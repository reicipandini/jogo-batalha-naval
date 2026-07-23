(function () {

  // ==============================
  // CONFIGURAÇÃO DO JOGO
  // ==============================

  const SIZE = 8;
  const MAX_AMMO = 32;

  const SHIPS = [
    { id: "pa", name: "Porta-Aviões", size: 4 },
    { id: "cd", name: "Cruzador", size: 3 },
    { id: "sb", name: "Submarino", size: 2 }
  ];


  const boardEl = document.getElementById("board");
  const ammoEl = document.getElementById("ammo-value");
  const shipsEl = document.getElementById("ships-panel");
  const messageEl = document.getElementById("message");

  const btnGiveUp = document.getElementById("btn-giveup");
  const btnRestart = document.getElementById("btn-restart");


  let grid;
  let ammo;
  let hitsByShip;
  let gameOver;



  // ==============================
  // POSICIONAR NAVIOS
  // ==============================

  function posicionarNaviosAleatoriamente() {

    const novoGrid = [];

    for (let l = 0; l < SIZE; l++) {

      novoGrid.push(
        Array.from(
          { length: SIZE },
          () => ({
            shipId: null,
            hit: false
          })
        )
      );

    }


    for (const ship of SHIPS) {

      let posicionado = false;


      while (!posicionado) {

        const horizontal = Math.random() < 0.5;

        const linha = Math.floor(Math.random() * SIZE);
        const coluna = Math.floor(Math.random() * SIZE);


        const celulas = [];


        for (let i = 0; i < ship.size; i++) {

          const l = horizontal ? linha : linha + i;
          const c = horizontal ? coluna + i : coluna;

          celulas.push([l, c]);

        }


        const cabe = celulas.every(([l, c]) =>
          l >= 0 &&
          l < SIZE &&
          c >= 0 &&
          c < SIZE &&
          novoGrid[l][c].shipId === null
        );


        if (cabe) {

          celulas.forEach(([l, c]) => {
            novoGrid[l][c].shipId = ship.id;
          });

          posicionado = true;

        }

      }

    }


    return novoGrid;

  }



  // ==============================
  // RENDERIZA TABULEIRO
  // ==============================

  function renderTabuleiro() {

    boardEl.innerHTML = "";


    for (let l = 0; l < SIZE; l++) {

      for (let c = 0; c < SIZE; c++) {


        const btn = document.createElement("button");

        btn.className = "cell";


        btn.setAttribute(
          "aria-label",
          `Linha ${l + 1}, coluna ${c + 1}`
        );


        btn.addEventListener(
          "click",
          () => atirar(l, c)
        );


        boardEl.appendChild(btn);

      }

    }

  }



  // ==============================
  // PAINEL DOS NAVIOS
  // ==============================

  function renderPainelNavios() {

    shipsEl.innerHTML = "";


    for (const ship of SHIPS) {


      const row = document.createElement("div");
      row.className = "ship-row";


      const label = document.createElement("span");

      label.className = "ship-name";
      label.textContent = ship.name;


      const cellsWrap = document.createElement("div");

      cellsWrap.className = "ship-cells";

      cellsWrap.id = `cells-${ship.id}`;



      for (let i = 0; i < ship.size; i++) {

        cellsWrap.appendChild(
          document.createElement("span")
        );

      }


      row.appendChild(label);
      row.appendChild(cellsWrap);

      shipsEl.appendChild(row);

    }

  }



  function atualizarPainelNavios() {


    for (const ship of SHIPS) {


      const wrap = document.getElementById(
        `cells-${ship.id}`
      );


      const marcadores = wrap.querySelectorAll("span");


      marcadores.forEach((span, i) => {

        span.classList.toggle(
          "filled",
          i < hitsByShip[ship.id]
        );

      });


    }


  }



  // ==============================
  // INTERFACE
  // ==============================


  function atualizarMunicao() {

    ammoEl.textContent = ammo;

    ammoEl.classList.toggle(
      "low",
      ammo <= 5
    );

  }



  function setMensagem(texto) {

    messageEl.textContent = texto;

  }



  function bloquearTabuleiro() {

    boardEl
      .querySelectorAll(".cell")
      .forEach(cell => {

        cell.disabled = true;

      });

  }



  function celulaEm(l, c) {

    return boardEl.children[l * SIZE + c];

  }




  // ==============================
  // ATIRAR
  // ==============================


  function atirar(l, c) {


    if (gameOver) return;


    const cell = grid[l][c];


    if (cell.hit) return;


    ammo--;

    atualizarMunicao();


    const cellEl = celulaEm(l, c);


    cell.hit = true;



    if (cell.shipId) {


      hitsByShip[cell.shipId]++;


      cellEl.classList.add("hit");

      cellEl.textContent = "✹";



      const ship = SHIPS.find(
        s => s.id === cell.shipId
      );



      if (hitsByShip[cell.shipId] === ship.size) {

        setMensagem(
          `${ship.name} destruído!`
        );

      } else {

        setMensagem(
          "Impacto confirmado!"
        );

      }



    } else {


      cellEl.classList.add("miss");

      cellEl.textContent = "·";


      setMensagem(
        "Água. Sem alvo nessa posição."
      );


    }



    atualizarPainelNavios();



    const venceu = SHIPS.every(
      s => hitsByShip[s.id] === s.size
    );



    if (venceu) {


      gameOver = true;

      bloquearTabuleiro();


      setMensagem(
        `Frota afundada! Você venceu usando ${MAX_AMMO - ammo} tiros.`
      );


      return;

    }



    if (ammo <= 0) {


      gameOver = true;


      revelarNaviosRestantes();


      bloquearTabuleiro();


      setMensagem(
        "Munição esgotada. Você perdeu."
      );

    }


  }




  // ==============================
  // REVELAR NAVIOS
  // ==============================


  function revelarNaviosRestantes() {


    for (let l = 0; l < SIZE; l++) {

      for (let c = 0; c < SIZE; c++) {


        const cell = grid[l][c];


        if (cell.shipId && !cell.hit) {


          const cellEl = celulaEm(l, c);


          cellEl.classList.add(
            "revealed"
          );


          cellEl.textContent = "▢";


        }

      }

    }


  }





  // ==============================
  // BOTÕES
  // ==============================


  btnGiveUp.addEventListener(
    "click",
    () => {


      if (gameOver) return;


      gameOver = true;


      revelarNaviosRestantes();

      bloquearTabuleiro();


      setMensagem(
        "Você desistiu. As posições da frota foram reveladas."
      );


    }
  );



  btnRestart.addEventListener(
    "click",
    iniciarJogo
  );





  // ==============================
  // INICIAR JOGO
  // ==============================


  function iniciarJogo() {


    grid = posicionarNaviosAleatoriamente();


    ammo = MAX_AMMO;


    hitsByShip = {
      pa: 0,
      cd: 0,
      sb: 0
    };


    gameOver = false;


    renderTabuleiro();

    renderPainelNavios();

    atualizarPainelNavios();

    atualizarMunicao();


    setMensagem(
      "Nova partida! Escolha uma célula para atirar."
    );


  }



  iniciarJogo();



})();