// Browser adapter for Manvir Sohi's original C++ algorithms.
// Original method bodies are extracted by extract.py; no JavaScript AI fallback.
#include <algorithm>
#include <array>
#include <cctype>
#include <cmath>
#include <limits>
#include <map>
#include <string>
#include <vector>
#include "upstream/MagicBitBoard.h"
#include "upstream/bitboard.h"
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

enum ChessPiece { NoPiece,Pawn,Knight,Bishop,Rook,Queen,King };
class Chess {
public:
    std::vector<BitMove> generateAllMoves(const std::string&,int);
    int evaluateBoard(const std::string&);
    int negamax(std::string&,int,int,int,int);
    int _countMoves=0;
};
#include "generated/chess.inc"

static Connect4 connect;
static Chess chess;
static std::string c4Board(42,'0');
static int turn=0;
static bool magicReady=false;
static int chessNodes=0, chessScore=0;
static bool validChess(const char* board, int color) {
    if (!board || (color!=1 && color!=-1)) return false;
    std::string s(board);
    if(s.size()!=64 || s.find_first_not_of("0PNBRQKpnbrqk")!=std::string::npos) return false;
    return std::count(s.begin(),s.end(),'K')==1 && std::count(s.begin(),s.end(),'k')==1;
}
static void initChess() { if(!magicReady){initMagicBitboards(); magicReady=true;} }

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
// Experimental analysis only: original generator returns pseudo-legal moves.
// Root adapter uses original state generator, not the graphical grid.
EXPORT int chess_move_count(const char* raw,int color){
    if(!validChess(raw,color))return -1;
    initChess();return static_cast<int>(chess.generateAllMoves(raw,color).size());
}
EXPORT int chess_analyze(const char* raw,int color,int depth){
    chessNodes=0;chessScore=0;
    if(!validChess(raw,color)||depth<1||depth>3)return -1;
    initChess();std::string state(raw);chess._countMoves=0;
    int bestVal=negInfinite,best=-1;
    for(auto move:chess.generateAllMoves(state,color)){
        char saved=state[move.to],piece=state[move.from];
        state[move.to]=piece;state[move.from]='0';
        int value=-chess.negamax(state,depth-1,-posInfinite,-negInfinite,-color);
        state[move.from]=piece;state[move.to]=saved;
        if(value>bestVal){bestVal=value;best=move.from*64+move.to;}
    }
    chessNodes=chess._countMoves;chessScore=best<0?0:bestVal;return best;
}
EXPORT int chess_nodes(){return chessNodes;}
EXPORT int chess_score(){return chessScore;}
}

#ifdef NATIVE_TEST
#include <cassert>
#include <iostream>
#include <stdexcept>
#endif
#include "legal-chess.h"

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
    const std::string start="RNBQKBNRPPPPPPPP"+std::string(32,'0')+"pppppppprnbqkbnr";
    assert(chess_move_count(start.c_str(),1)==20);
    assert(chess_move_count(start.c_str(),-1)==20);
    assert(chess.evaluateBoard(start)==0);
    // Compare upstream magic lookup against upstream ray functions.
    for(int sq=0;sq<64;sq++){
        unsigned long long x=0x9e3779b97f4a7c15ULL;
        for(int j=0;j<64;j++){x^=x<<13;x^=x>>7;x^=x<<17;assert(getRookAttacks(sq,x)==ratt(sq,x));assert(getBishopAttacks(sq,x)==batt(sq,x));}
    }
    int best=chess_analyze(start.c_str(),1,2);assert(best>=0&&chess_nodes()>0);
    bool found=false;for(auto m:chess.generateAllMoves(start,1))if(m.from*64+m.to==best)found=true;assert(found);
    assert(chess_analyze(start.c_str(),1,4)==-1);
    legalchess::tests();
    std::cout<<"Native C++ checks passed: Connect Four state, win/block/terminal, chess opening, magic lookups and search.\n";
}
#endif
