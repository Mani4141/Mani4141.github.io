#include "Connect4.h"
#include "Bit.h"
#include "BitHolder.h"
#include "ChessSquare.h"
#include "Player.h"

#include <limits>   // std::numeric_limits
#include <array>    // for move ordering arrays

// ---------------------------------------------
// Construction / Destruction
// ---------------------------------------------
Connect4::Connect4()
{
    _grid = new Grid(COLS, ROWS);
}

Connect4::~Connect4()
{
    delete _grid;
}

// ---------------------------------------------
// Create piece for a given player number (0 or 1)
// 0 -> red.png, 1 -> yellow.png
// ---------------------------------------------
Bit* Connect4::PieceForPlayer(const int playerNumber)
{
    Bit* bit = new Bit();
    const char* file = (playerNumber == 1) ? "yellow.png" : "red.png";
    bit->LoadTextureFromFile(file);
    bit->setOwner(getPlayerAt(playerNumber));  // owner 0 or 1 directly
    return bit;
}

// ---------------------------------------------
// Setup (App decides whether to enable AI and which side.)
// ---------------------------------------------
void Connect4::setUpBoard()
{
    setNumberOfPlayers(2);
    _gameOptions.rowX = COLS;
    _gameOptions.rowY = ROWS;

    _grid->initializeSquares(80, "square.png");
    startGame();
}

// ---------------------------------------------
// Placement rule: drop piece to lowest open row in column.
// ---------------------------------------------
bool Connect4::actionForEmptyHolder(BitHolder &holder)
{
    int col = holderColumnIndex(holder);
    if (col < 0 || col >= COLS) return false;

    int row = lowestOpenRowInColumn(col);
    if (row == -1) return false; // column full

    // Current player's number is 0 or 1
    const int pn = getCurrentPlayer()->playerNumber();
    Bit* bit = PieceForPlayer(pn);
    if (!bit) return false;

    ChessSquare* dest = _grid->getSquare(col, row);
    if (!dest || dest->bit()) { delete bit; return false; }

    bit->setPosition(dest->getPosition());
    dest->setBit(bit);

    endTurn();
    return true;
}

// No piece moving in Connect 4
bool Connect4::canBitMoveFrom(Bit &, BitHolder &) { return false; }
bool Connect4::canBitMoveFromTo(Bit &, BitHolder &, BitHolder &) { return false; }

// ---------------------------------------------
// Cleanup
// ---------------------------------------------
void Connect4::stopGame()
{
    _grid->forEachSquare([](ChessSquare* square, int, int) {
        square->destroyBit();
    });
}

// ---------------------------------------------
// Winner / Draw detection (live grid)
// ---------------------------------------------
Player* Connect4::ownerAt(int x, int y) const
{
    ChessSquare* sq = _grid->getSquare(x, y);
    if (!sq) return nullptr;
    Bit* b = sq->bit();
    return b ? b->getOwner() : nullptr;
}

bool Connect4::fourConnectedFrom(int x, int y) const
{
    Player* p = ownerAt(x, y);
    if (!p) return false;

    const int dirs[4][2] = { {1,0},{0,1},{1,1},{1,-1} };

    for (auto &d : dirs) {
        int count = 1;
        for (int k = 1; k < 4; ++k) {
            int nx = x + d[0]*k, ny = y + d[1]*k;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) break;
            if (ownerAt(nx, ny) == p) count++; else break;
        }
        for (int k = 1; k < 4; ++k) {
            int nx = x - d[0]*k, ny = y - d[1]*k;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) break;
            if (ownerAt(nx, ny) == p) count++; else break;
        }
        if (count >= 4) return true;
    }
    return false;
}

Player* Connect4::checkForWinner()
{
    for (int y = 0; y < ROWS; ++y) {
        for (int x = 0; x < COLS; ++x) {
            if (fourConnectedFrom(x, y)) return ownerAt(x, y);
        }
    }
    return nullptr;
}

bool Connect4::checkForDraw()
{
    for (int c = 0; c < COLS; ++c) {
        if (!columnIsFull(c)) return false;
    }
    return (checkForWinner() == nullptr);
}

bool Connect4::columnIsFull(int col) const
{
    ChessSquare* top = _grid->getSquare(col, 0);
    return top && top->bit();
}

int Connect4::lowestOpenRowInColumn(int col) const
{
    for (int y = ROWS - 1; y >= 0; --y) {
        ChessSquare* sq = _grid->getSquare(col, y);
        if (sq && !sq->bit()) return y;
    }
    return -1;
}

// ---------------------------------------------
// State serialization (live grid) — '0' empty, '1' = player0, '2' = player1
// ---------------------------------------------
std::string Connect4::initialStateString()
{
    return std::string(COLS * ROWS, '0');
}

std::string Connect4::stateString()
{
    std::string s(COLS * ROWS, '0');
    _grid->forEachSquare([&](ChessSquare* square, int x, int y) {
        Bit* bit = square->bit();
        if (bit) s[y * COLS + x] = char('0' + (bit->getOwner()->playerNumber() + 1));
    });
    return s;
}

void Connect4::setStateString(const std::string &s)
{
    _grid->forEachSquare([&](ChessSquare* square, int x, int y) {
        int idx = y * COLS + x;
        if (idx < 0 || idx >= (int)s.size()) return;
        int pn1based = s[idx] - '0'; // 0,1,2
        if (pn1based == 0) {
            square->setBit(nullptr);
        } else {
            square->setBit(PieceForPlayer(pn1based - 1)); // 1->0, 2->1
        }
    });
}

// ---------------------------------------------
// Map holder to its column
// ---------------------------------------------
int Connect4::holderColumnIndex(const BitHolder& holder) const
{
    for (int y = 0; y < ROWS; ++y) {
        for (int x = 0; x < COLS; ++x) {
            ChessSquare* sq = _grid->getSquare(x, y);
            if (sq == &holder) return x;
        }
    }
    return -1;
}

// ---------------------------------------------
// Hypothetical "does this move make 4" for player number (0/1)
// WITHOUT mutating the grid. (Used by quick checks.)
// ---------------------------------------------
bool Connect4::wouldMakeFour(int col, int playerPN) const
{
    if (col < 0 || col >= COLS) return false;
    int row = lowestOpenRowInColumn(col);
    if (row == -1) return false;

    auto ownerNumAt = [&](int x, int y) -> int {
        Player* p = ownerAt(x, y);
        return p ? p->playerNumber() : -1; // -1 empty, 0 or 1 occupied
    };
    auto ownerNumWithHypo = [&](int x, int y) -> int {
        if (x == col && y == row) return playerPN;
        return ownerNumAt(x, y);
    };

    const int dirs[4][2] = { {1,0},{0,1},{1,1},{1,-1} };
    for (auto &d : dirs) {
        int count = 1;
        for (int k = 1; k < 4; ++k) {
            int nx = col + d[0]*k, ny = row + d[1]*k;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) break;
            if (ownerNumWithHypo(nx, ny) == playerPN) count++; else break;
        }
        for (int k = 1; k < 4; ++k) {
            int nx = col - d[0]*k, ny = row - d[1]*k;
            if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) break;
            if (ownerNumWithHypo(nx, ny) == playerPN) count++; else break;
        }
        if (count >= 4) return true;
    }
    return false;
}

// ---------------------------------------------
// AI helpers (use actual player numbers 0/1) — (kept for quick checks)
// ---------------------------------------------
static inline int detectAIPlayerNumber(const Game* g) {
    if (g->getPlayerAt(0)->isAIPlayer()) return 0;
    if (g->getPlayerAt(1)->isAIPlayer()) return 1;
    return -1; // 2P mode
}

// After we play 'col' as mePN, can the opponent (oppPN) win immediately?
bool Connect4::opponentWinsImmediatelyIfIPlay(int col, int mePN, int oppPN)
{
    int row = lowestOpenRowInColumn(col);
    if (row == -1) return false;

    auto ownerNumAt = [&](int x, int y) -> int {
        Player* p = ownerAt(x, y);
        return p ? p->playerNumber() : -1;
    };
    auto ownerNumWithBoth = [&](int x, int y, int replyCol, int replyRow) -> int {
        if (x == col && y == row)         return mePN;
        if (x == replyCol && y == replyRow) return oppPN;
        return ownerNumAt(x, y);
    };

    for (int c = 0; c < COLS; ++c) {
        int rr = lowestOpenRowInColumn(c);
        if (rr == -1) continue;

        const int dirs[4][2] = { {1,0},{0,1},{1,1},{1,-1} };
        for (auto &d : dirs) {
            int count = 1;
            for (int k = 1; k < 4; ++k) {
                int nx = c + d[0]*k, ny = rr + d[1]*k;
                if (nx<0||nx>=COLS||ny<0||ny>=ROWS) break;
                if (ownerNumWithBoth(nx,ny,c,rr) == oppPN) count++; else break;
            }
            for (int k = 1; k < 4; ++k) {
                int nx = c - d[0]*k, ny = rr - d[1]*k;
                if (nx<0||nx>=COLS||ny<0||ny>=ROWS) break;
                if (ownerNumWithBoth(nx,ny,c,rr) == oppPN) count++; else break;
            }
            if (count >= 4) return true;
        }
    }
    return false;
}

// ---------------------------------------------
// Negamax + alpha-beta on a COPY of the board state
// State encoding: string length 42; '0' empty, '1' = player0, '2' = player1
// ---------------------------------------------
static inline int sidx(int x, int y, int cols) { return y * cols + x; }

int Connect4::lowestOpenRowInState(const std::string& s, int col) const
{
    for (int y = ROWS - 1; y >= 0; --y) {
        char c = s[sidx(col, y, COLS)];
        if (c == '0') return y;
    }
    return -1;
}

bool Connect4::dropInState(std::string& s, int col, int playerPN) const
{
    int row = lowestOpenRowInState(s, col);
    if (row == -1) return false;
    s[sidx(col, row, COLS)] = char('1' + playerPN); // 0->'1', 1->'2'
    return true;
}

bool Connect4::checkWinInState(const std::string& s, int playerPN) const
{
    const char T = char('1' + playerPN);

    // Horizontal
    for (int y = 0; y < ROWS; ++y)
        for (int x = 0; x <= COLS - 4; ++x)
            if (s[sidx(x, y, COLS)] == T &&
                s[sidx(x+1, y, COLS)] == T &&
                s[sidx(x+2, y, COLS)] == T &&
                s[sidx(x+3, y, COLS)] == T) return true;

    // Vertical
    for (int x = 0; x < COLS; ++x)
        for (int y = 0; y <= ROWS - 4; ++y)
            if (s[sidx(x, y, COLS)] == T &&
                s[sidx(x, y+1, COLS)] == T &&
                s[sidx(x, y+2, COLS)] == T &&
                s[sidx(x, y+3, COLS)] == T) return true;

    // Diagonal down-right
    for (int y = 0; y <= ROWS - 4; ++y)
        for (int x = 0; x <= COLS - 4; ++x)
            if (s[sidx(x, y, COLS)] == T &&
                s[sidx(x+1, y+1, COLS)] == T &&
                s[sidx(x+2, y+2, COLS)] == T &&
                s[sidx(x+3, y+3, COLS)] == T) return true;

    // Diagonal up-right
    for (int y = 3; y < ROWS; ++y)
        for (int x = 0; x <= COLS - 4; ++x)
            if (s[sidx(x, y, COLS)] == T &&
                s[sidx(x+1, y-1, COLS)] == T &&
                s[sidx(x+2, y-2, COLS)] == T &&
                s[sidx(x+3, y-3, COLS)] == T) return true;

    return false;
}

bool Connect4::isTerminal(const std::string& s, int& winnerOut) const
{
    if (checkWinInState(s, 0)) { winnerOut = 0; return true; }
    if (checkWinInState(s, 1)) { winnerOut = 1; return true; }
    // draw if every column's top is occupied
    for (int c = 0; c < COLS; ++c)
        if (s[sidx(c, 0, COLS)] == '0') { winnerOut = -1; return false; }
    winnerOut = -1; // draw
    return true;
}

int Connect4::evaluateState(const std::string& s, int playerPN) const
{
    auto scoreFor = [&](int targetPN)->int {
        const char T = char('1' + targetPN);
        int sc = 0;

        // center bias
        int centerCount = 0;
        for (int y = 0; y < ROWS; ++y)
            if (s[sidx(COLS/2, y, COLS)] == T) centerCount++;
        sc += centerCount * 3;

        auto scoreWindow = [&](char a, char b, char c, char d) {
            int self = (a==T) + (b==T) + (c==T) + (d==T);
            int empty = (a=='0') + (b=='0') + (c=='0') + (d=='0');
            if (self == 4)                     sc += 100000;
            else if (self == 3 && empty == 1)  sc += 100;
            else if (self == 2 && empty == 2)  sc += 10;
        };

        // Horizontal
        for (int y = 0; y < ROWS; ++y)
            for (int x = 0; x <= COLS - 4; ++x)
                scoreWindow(
                    s[sidx(x, y, COLS)], s[sidx(x+1, y, COLS)],
                    s[sidx(x+2, y, COLS)], s[sidx(x+3, y, COLS)]
                );

        // Vertical
        for (int x = 0; x < COLS; ++x)
            for (int y = 0; y <= ROWS - 4; ++y)
                scoreWindow(
                    s[sidx(x, y, COLS)], s[sidx(x, y+1, COLS)],
                    s[sidx(x, y+2, COLS)], s[sidx(x, y+3, COLS)]
                );

        // Diagonal down-right
        for (int y = 0; y <= ROWS - 4; ++y)
            for (int x = 0; x <= COLS - 4; ++x)
                scoreWindow(
                    s[sidx(x, y, COLS)], s[sidx(x+1, y+1, COLS)],
                    s[sidx(x+2, y+2, COLS)], s[sidx(x+3, y+3, COLS)]
                );

        // Diagonal up-right
        for (int y = 3; y < ROWS; ++y)
            for (int x = 0; x <= COLS - 4; ++x)
                scoreWindow(
                    s[sidx(x, y, COLS)], s[sidx(x+1, y-1, COLS)],
                    s[sidx(x+2, y-2, COLS)], s[sidx(x+3, y-3, COLS)]
                );

        return sc;
    };

    int me  = scoreFor(playerPN);
    int opp = scoreFor(1 - playerPN);
    return me - (opp / 2);
}

int Connect4::negamax(std::string& state, int depth, int alpha, int beta, int playerPN)
{
    int winner;
    if (isTerminal(state, winner) || depth == 0) {
        if (winner == playerPN)   return  1000000 + depth; // prefer quicker wins
        if (winner == 1-playerPN) return -1000000 - depth; // prefer slower losses
        return evaluateState(state, playerPN);
    }

    int best = std::numeric_limits<int>::min();

    // Move ordering: center-first
    static const int order[COLS] = {3, 2, 4, 1, 5, 0, 6};

    for (int oi = 0; oi < COLS; ++oi) {
        int col = order[oi];
        if (state[sidx(col,0,COLS)] != '0') continue; // column full at top

        std::string child = state;
        if (!dropInState(child, col, playerPN)) continue;

        int val = -negamax(child, depth - 1, -beta, -alpha, 1 - playerPN);
        if (val > best) best = val;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break; // alpha-beta cut
    }

    return best;
}

// ---------------------------------------------
// AI turn: choose move via Negamax + alpha-beta
// ---------------------------------------------
int Connect4::chooseAIMove()
{
    // Which side is AI?
    int aiPN = detectAIPlayerNumber(this);
    if (aiPN < 0) return -1; // no AI in 2P mode

    // Get a copy of the board
    std::string state = stateString();

    // Quick terminal or immediate win checks
    int winnerOut;
    if (isTerminal(state, winnerOut)) return -1; // game already over

    // If any immediate winning move exists, take it
    static const int rootOrder[COLS] = {3, 2, 4, 1, 5, 0, 6};
    for (int oi = 0; oi < COLS; ++oi) {
        int c = rootOrder[oi];
        std::string tmp = state;
        if (!dropInState(tmp, c, aiPN)) continue;
        if (checkWinInState(tmp, aiPN)) return c;
    }

    // Negamax search
    const int MAX_DEPTH = 6; // adjust if perf allows
    int alpha = std::numeric_limits<int>::min() / 4;
    int beta  = std::numeric_limits<int>::max() / 4;

    int bestCol = -1;
    int bestVal = std::numeric_limits<int>::min();

    for (int oi = 0; oi < COLS; ++oi) {
        int c = rootOrder[oi];
        if (state[sidx(c,0,COLS)] != '0') continue;

        std::string child = state;
        if (!dropInState(child, c, aiPN)) continue;

        int val = -negamax(child, MAX_DEPTH - 1, -beta, -alpha, 1 - aiPN);
        if (val > bestVal) {
            bestVal = val;
            bestCol = c;
        }
        if (val > alpha) alpha = val;
    }

    // Fallback: first legal
    if (bestCol == -1) {
        for (int c = 0; c < COLS; ++c)
            if (state[sidx(c,0,COLS)] == '0') return c;
        return -1;
    }
    return bestCol;
}

void Connect4::updateAI()
{
    int col = chooseAIMove();
    if (col < 0) return;
    ChessSquare* top = _grid->getSquare(col, 0);
    if (top) (void)actionForEmptyHolder(*top);
}
