#include "logger-source/Logger.h"
#include <sstream>
#include <iomanip>
#include <algorithm>
#include <string>
#include <emscripten/emscripten.h>
static std::string output;
static LogView view;
static std::string quote(const std::string& s){
 std::ostringstream o;o<<'"';for(unsigned char c:s){switch(c){case '"':o<<"\\\"";break;case '\\':o<<"\\\\";break;case '\n':o<<"\\n";break;case '\r':o<<"\\r";break;case '\t':o<<"\\t";break;default:if(c<32)o<<"\\u"<<std::hex<<std::setw(4)<<std::setfill('0')<<int(c)<<std::dec;else o<<c;}}o<<'"';return o.str();
}
extern "C"{
EMSCRIPTEN_KEEPALIVE void logger_reset(){Logger::InitMemory();Logger::Clear();Logger::SetMaxEntries(100);}
EMSCRIPTEN_KEEPALIVE void logger_clear(){Logger::Clear();}
EMSCRIPTEN_KEEPALIVE void logger_capacity(int n){Logger::SetMaxEntries(size_t(std::clamp(n,0,2000)));}
EMSCRIPTEN_KEEPALIVE void logger_emit(int level,const char* ch,const char* msg){std::string c=ch?ch:"APP",m=msg?msg:"";if(level==1)Logger::Warn(c,m);else if(level==2)Logger::Error(c,m);else Logger::Info(c,m);}
EMSCRIPTEN_KEEPALIVE void logger_burst(int n){for(int i=0;i<std::clamp(n,0,5000);i++){std::string m="Synthetic worker event "+std::to_string(i+1);logger_emit(i%11==0?2:i%5==0?1:0,"WORKER",m.c_str());}}
EMSCRIPTEN_KEEPALIVE const char* logger_view(int refresh,int severity,const char* search,const char* channel,int timestamps){
 if(refresh)Logger::ReadView(view,view.revision==0?std::numeric_limits<uint64_t>::max():view.revision);
 std::ostringstream o;o<<"{\"revision\":"<<view.revision<<",\"total\":"<<view.total<<",\"evicted\":"<<view.evicted<<",\"retained\":"<<view.entries.size()<<",\"capacity\":"<<view.capacity<<",\"rows\":[";
 bool first=true;for(const auto& e:view.entries){if(!Logger::Matches(e,severity,search?search:"",channel?channel:""))continue;if(!first)o<<',';first=false;
 auto line=Logger::FormatLine(e,true);auto time=line.size()>=14?line.substr(1,12):"";
 o<<"{\"id\":"<<e.sequence<<",\"time\":"<<quote(time)<<",\"level\":"<<quote(e.level==LogLevel::Info?"INFO":e.level==LogLevel::Warn?"WARN":"ERROR")<<",\"channel\":"<<quote(e.channel)<<",\"message\":"<<quote(e.text)<<",\"line\":"<<quote(Logger::FormatLine(e,timestamps!=0))<<"}";
 }o<<"]}";output=o.str();return output.c_str();
}
}
