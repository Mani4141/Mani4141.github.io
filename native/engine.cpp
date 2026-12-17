// Portfolio bindings only. Chess rules/search live in the Chess-with-Ai repository.
#include <algorithm>
#include <array>
#include <cassert>
#include <iostream>
#include <limits>
#include <string>
#include "chess-source/engine/ChessEngine.h"
#ifdef __EMSCRIPTEN__
#include <emscripten/emscripten.h>
#define EXPORT EMSCRIPTEN_KEEPALIVE
#else
#define EXPORT
#endif
class Connect4 {
public:
    static constexpr int COLS=7, ROWS=6;
    int lowestOpenRowInState(const std::string&,int) const;
    bool dropInState(std::string&,int,int) const;
    bool checkWinInState(const std::string&,int) const;
    bool isTerminal(const std::string&,int&) const;
    int evaluateState(const std::string&,int) const;
    int negamax(std::string&,int,int,int,int);
    int chooseAIMove(const std::string&,int);
};
#include "generated/connect4.inc"


static Connect4 connect;
static std::string c4Board(42,'0');
static int turn=0;

static std::string chessResult;
static const char* chessSnapshot(){chessResult=ChessEngine::snapshot();return chessResult.c_str();}
extern "C" {
EXPORT void c4_reset(){ c4Board.assign(42,'0');turn=0; }
EXPORT const char* c4_state(){ return c4Board.c_str(); }
// 0 = ongoing, 1/2 = winning piece, 3 = draw
EXPORT int c4_status(){int winner=-1;return connect.isTerminal(c4Board,winner)?(winner<0?3:winner+1):0;}
EXPORT int c4_play(int column){
    if(column<0||column>=7||turn!=0||c4_status()!=0)return -1;
    if(!connect.dropInState(c4Board,column,0))return -1;
    turn=1;return column;
}
EXPORT int c4_ai(){
    if(turn!=1||c4_status()!=0)return -1;
    int column=connect.chooseAIMove(c4Board,1);
    if(column<0||column>=7||!connect.dropInState(c4Board,column,1))return -1;
    turn=0;return column;
}
EXPORT int c4_choose(const char* raw,int player){
    if(!raw||(player!=0&&player!=1))return -1;
    std::string s(raw);
    if(s.size()!=42||s.find_first_not_of("012")!=std::string::npos)return -1;
    return connect.chooseAIMove(s,player);
}

EXPORT int chess_move_count(const char* raw,int color){return raw?ChessEngine::originalMoveCount(raw,color):-1;}
EXPORT int chess_analyze(const char* raw,int color,int depth){return raw?ChessEngine::originalAnalyze(raw,color,depth):-1;}
EXPORT const char* chess_position_analyze(const char* fen,int color,int depth){chessResult=ChessEngine::analyzePosition(fen?fen:"",color,depth);return chessResult.c_str();}
EXPORT int chess_nodes(){return ChessEngine::analysisNodes();}
EXPORT int chess_score(){return ChessEngine::analysisScore();}
EXPORT const char* game_chess_reset(){ChessEngine::reset();return chessSnapshot();}
EXPORT const char* game_chess_play(const char* move){return move&&ChessEngine::play(move)?chessSnapshot():nullptr;}
EXPORT const char* game_chess_ai(int depth){return ChessEngine::ai(depth)?chessSnapshot():nullptr;}
EXPORT const char* game_chess_undo(){ChessEngine::undo();return chessSnapshot();}
EXPORT const char* game_chess_claim(){return ChessEngine::claim()?chessSnapshot():nullptr;}
}
#ifdef NATIVE_TEST
int main(){
    std::string board(42,'0');
    assert(connect.dropInState(board,0,0)&&board[35]=='1');
    for(int i=0;i<5;i++)assert(connect.dropInState(board,0,i%2));
    assert(!connect.dropInState(board,0,1));
    board.assign(42,'0');
    board[35]=board[36]=board[37]='2';
    assert(c4_choose(board.c_str(),1)==3);
    board.assign(42,'0');board[35]=board[36]=board[37]='1';
    assert(c4_choose(board.c_str(),1)==3);
    board[38]='1';assert(c4_choose(board.c_str(),1)==-1);
    assert(c4_choose("bad",1)==-1);
    c4_reset();assert(c4_play(3)==3);assert(c4_ai()>=0);
    std::string current=c4_state();assert(std::count(current.begin(),current.end(),'1')==1&&std::count(current.begin(),current.end(),'2')==1);
    c4_reset();assert(c4_play(-1)==-1&&c4_play(7)==-1);

    ChessEngine::runTests();
    std::cout<<"Connect Four and upstream shared chess native checks passed.\n";
}
#endif
