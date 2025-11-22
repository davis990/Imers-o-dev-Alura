// Referência ao container que segura todos os cards
let cardContainer = document.querySelector(".card-container");

// Array onde os dados carregados de hospedagem.json serão armazenados
let dados = [];

// Seleciona o input de busca. Suporta id 'search-input' ou 'Pesquisa-input' caso o HTML use esse id.
const searchInput = document.getElementById("search-input") || document.getElementById("Pesquisa-input");

// Função principal que busca (carrega) dados e renderiza conforme o termo digitado
async function iniciarBusca() {
    // Lê o valor atual do input, remove espaços nas extremidades e normaliza para minúsculas
    const termo = (searchInput ? searchInput.value : "").trim().toLowerCase();

    // Se ainda não carregamos os dados, faz fetch do arquivo JSON
    if (dados.length === 0) {
        const resposta = await fetch("hospedagem.json"); // solicita o arquivo hospedagem.json
        dados = await resposta.json(); // transforma a resposta em objeto/array JS
    }

    // Limpa o container de cards antes de renderizar os resultados
    cardContainer.innerHTML = "";

    // Filtra os dados por nome ou descrição quando termo existe; caso contrário retorna todos
    const resultados = termo
        ? dados.filter(d => (d.nome && d.nome.toLowerCase().includes(termo)) || (d.descricao && d.descricao.toLowerCase().includes(termo)))
        : dados;

    // Quando não há resultados, cria um card de aviso
    if (resultados.length === 0) {
        const article = document.createElement("article"); // cria elemento article
        article.classList.add("card"); // adiciona classe para manter estilo
        article.innerHTML = `
            <h2>Nenhum resultado</h2>
            <p>Nenhum resultado encontrado para "${termo}" :( </p>
        `; // conteúdo informando que não encontrou
        cardContainer.appendChild(article); // adiciona ao DOM
        return; // encerra a função
    }

    // Renderiza os cards que passaram pelo filtro
    renderizarCards(resultados);
}

function renderizarCards(dados) {
    for (let dado of dados) {
        let article = document.createElement("article");
        article.classList.add("card");
        // seleciona a fonte da imagem (campo 'img' preferencialmente, ou 'imagem')
        const imgSrc = dado.img || dado.imagem || '';
        // cria a marcação da imagem apenas se existir imgSrc
        const imgHtml = imgSrc ? `<img class="img" src="${imgSrc}" alt="${dado.nome}">` : '';
        article.innerHTML = `

        ${imgHtml} <!-- imagem (se existir) -->
        <h2>${dado.nome}</h2> <!-- título do card -->
        <p>${dado.descricao || ''}</p> <!-- descrição do card -->
        <a href="${dado.link || '#'}" target="_blank"> Saiba Mais</a> <!-- link para mais informações -->
        `;

        cardContainer.appendChild(article);
    }

}

// Filtragem em tempo real: mostra/esconde cards já presentes no DOM
function filterCardsLive() {
    // obtém o termo atual do input (normalizado)
    const termo = (searchInput ? searchInput.value : '').trim().toLowerCase();
    // seleciona todos os cards existentes no container
    const cards = cardContainer ? cardContainer.querySelectorAll('.card') : [];
    // itera sobre cada card e decide se deve mostrar ou esconder
    cards.forEach(card => {
        const h2 = card.querySelector('h2'); // título do card
        const p = card.querySelector('p'); // descrição do card
        // concatena título e descrição para buscar o termo
        const text = ((h2 && h2.textContent) ? h2.textContent : '') + ' ' + ((p && p.textContent) ? p.textContent : '');
        const match = !termo || text.toLowerCase().includes(termo); // verifica se há correspondência
        card.style.display = match ? '' : 'none'; // esconde caso não corresponda
    });
}

// Conectar listeners ao input de busca (input ao digitar e Enter para buscar)
if (searchInput) {
    // ao digitar, aplica o filtro em tempo real
    searchInput.addEventListener('input', filterCardsLive);
    // ao pressionar Enter, dispara a busca completa (que recarrega/filtra dados do JSON)
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            // impedir comportamento padrão se estiver dentro de um form
            e.preventDefault();
            iniciarBusca(); // chama a função de busca
        }
    });
}

// Após uma busca que renderiza cards, aplique o filtro atual (caso haja)
const originalIniciarBusca = iniciarBusca; // guarda referência da função original
iniciarBusca = async function() {
    await originalIniciarBusca(); // executa a busca/render original
    filterCardsLive(); // garante que o filtro atual seja aplicado aos novos cards
};

