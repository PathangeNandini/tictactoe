// const cells =document.querySelectorAll(".cell");
// const statustext = document.querySelector("#statustext");
// const restartbtn = document.querySelector("#restart");
// const pvpBtn=document.querySelector("#pvp");
// const pvcBtn=document.querySelector("#pvc");
// const winconditions =[
//     [0,1,2],[3,4,5],[6,7,8],
//     [0,3,6],[1,4,7],[2,5,8],
//     [0,4,8],[2,4,6]
// ];
// let options=["","","","","","","","",""];
// let currplayer="X";
// let running =false;
// let vsComputer=false;


// intialgame();

// function intialgame(){
//     cells.forEach(cell => cell.addEventListener("click",cellclicked));
//     restartbtn.addEventListener("click",restartgame);
//     statustext.textContent=`${currplayer}'s turn`;  
//     running=true;  
// }

// function cellclicked(){
//     const cellIndex=this.getAttribute("cellIndex");
//     if(options[cellIndex]!="" || !running){
//         return;
//     }
//     updateCell(this,cellIndex);
//     checkwinner();
// }
// function updateCell(cell,index){
//     options[index] =currplayer;
//     cell.textContent=currplayer;
// }
// function changeplayer(){
//     currplayer=(currplayer == "X") ? "O":"X";
//     statustext.textContent=`${currplayer}'s turn`;
// }
// function checkwinner(){
//     let roundwon=false;

//     for(let i=0;i<winconditions.length;i++){
//         const cond=winconditions[i];
//         const cellA=options[cond[0]];
//         const cellB=options[cond[1]];
//         const cellC=options[cond[2]];

//         if(cellA==""||cellB==""||cellC==""){
//             continue;
//         }
//         if(cellA == cellB && cellB == cellC){
//             roundwon=true;
//             break;
//         }
//     }
//     if(roundwon){
//         statustext.textContent =`${currplayer} wins😍`;
//         running=false;
//     }
//     else if(!options.includes("")){
//         statustext.textContent = `It is tie😊`;
//         running=false;
//     }
//     else{
//         changeplayer();
//     }
// }
// function restartgame(){
//     currplayer="X";
//     options=["","","","","","","","",""];
//     statustext.textContent=`${currplayer}'s turn`;
//     cells.forEach(cell => cell.textContent="");
//     running=true;
// }

const cells = document.querySelectorAll(".cell");
const statustext = document.querySelector("#statustext");
const restartbtn = document.querySelector("#restart");
const pvpBtn = document.querySelector("#pvp");
const pvcBtn = document.querySelector("#pvc");
const xScoreText = document.querySelector("#xScore");
const oScoreText = document.querySelector("#oScore");
const clickSound = new Audio("click.mp3");
const winSound = new Audio("win.mp3");
const tieSound = new Audio("tie.mp3");


const winconditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

let board = ["","","","","","","","",""];
let currplayer = "X";
let running = false;
let vsComputer = false;
let xScore = 0;
let oScore = 0;

statustext.textContent = "Choose a mode to start";

pvpBtn.onclick = () => startGame(false);
pvcBtn.onclick = () => startGame(true);

cells.forEach(cell => cell.addEventListener("click", cellClicked));


function playForOneSecond(sound){
    sound.currentTime = 0;
    sound.play();
    setTimeout(() => {
        sound.pause();
        sound.currentTime = 0;
    }, 1000);
}


function startGame(isComputer){
    vsComputer = isComputer;
    board = ["","","","","","","","",""];
    currplayer = "X";
    running = true;

    pvpBtn.disabled = true;
    pvcBtn.disabled = true;

    cells.forEach(c => c.textContent = "");
    statustext.textContent = "X's turn";
}

function cellClicked(){
    if(!running) return;

    const index = this.getAttribute("cellIndex");
    if(board[index] !== "") return;

    makeMove(index, currplayer);

    if(checkWinner(currplayer)){
        statustext.textContent = `${currplayer} wins 😍`;
        running = false;
        highlightWin(currplayer);
        playForOneSecond(winSound);

        if(currplayer === "X"){
            xScore++;
            xScoreText.textContent = xScore;
        } else {
            oScore++;
            oScoreText.textContent = oScore;
        }
        return;
    }


    if(isTie()){
        statustext.textContent = "It's a Tie 😊";
        playForOneSecond(tieSound);
        running = false;
        return;
    }

    currplayer = currplayer === "X" ? "O" : "X";
    statustext.textContent = `${currplayer}'s turn`;

    if(vsComputer && currplayer === "O"){
        setTimeout(computerMove, 400);
    }
}

function computerMove(){
    if(!running) return;

    let bestMove = minimax(board, "O").index;
    makeMove(bestMove, "O");

    if(checkWinner("O")){
        statustext.textContent = "Computer wins 🤖";
        running = false;
        highlightWin("O");
        playForOneSecond(winSound);


        oScore++;
        oScoreText.textContent = oScore;
        return;
    }

    if(isTie()){
        statustext.textContent = "It's a Tie 😊";
        playForOneSecond(tieSound);
        running = false;
        return;
    }

    currplayer = "X";
    statustext.textContent = "X's turn";
}

function makeMove(index, player){
    board[index] = player;
    cells[index].textContent = player;
    playForOneSecond(clickSound);
}



function isTie(){
    return board.every(cell => cell !== "");
}

function checkWinner(player){
    return winconditions.some(cond =>
        cond.every(i => board[i] === player)
    );
}

function minimax(newBoard, player){
    let empty = newBoard
        .map((v,i) => v === "" ? i : null)
        .filter(v => v !== null);

    if(checkStaticWinner(newBoard,"X")) return {score:-10};
    if(checkStaticWinner(newBoard,"O")) return {score:10};
    if(empty.length === 0) return {score:0};

    let moves = [];

    for(let i of empty){
        let move = { index: i };
        newBoard[i] = player;

        let result = minimax(newBoard, player === "O" ? "X" : "O");
        move.score = result.score;

        newBoard[i] = "";
        moves.push(move);
    }

    let bestMove;
    if(player === "O"){
        let bestScore = -Infinity;
        moves.forEach((m,i) => {
            if(m.score > bestScore){
                bestScore = m.score;
                bestMove = i;
            }
        });
    } else {
        let bestScore = Infinity;
        moves.forEach((m,i) => {
            if(m.score < bestScore){
                bestScore = m.score;
                bestMove = i;
            }
        });
    }
    return moves[bestMove];
}

function checkStaticWinner(b, p){
    return winconditions.some(cond =>
        cond.every(i => b[i] === p)
    );
}

function highlightWin(player){
    for(let cond of winconditions){
        if(cond.every(i => board[i] === player)){
            cond.forEach(i => cells[i].classList.add("win"));
            break;
        }
    }
}

restartbtn.onclick = () => {
    running = false;
    statustext.textContent = "Choose a mode to start";
    cells.forEach(c => {
        c.textContent = "";
        c.classList.remove("win");
    });
    pvpBtn.disabled = false;
    pvcBtn.disabled = false;
};

