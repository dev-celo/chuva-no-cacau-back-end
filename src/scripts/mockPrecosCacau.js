import db from "../services/firebaseService.js";

const collection = db.collection("preco_cacau_mock");

function gerarValorAleatório(base = 350, variacao = 50) {
  const max = base + variacao;
  const min = base - variacao;

  return Math.round(Math.random() * (max - min) + min)
}

async function popularMock() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = hoje.getMonth();

  const inicioDoMes = new Date(ano, mes, 1);

  console.log("🚀 Inserindo cotações de mock para o mês:", inicioDoMes.toLocaleString("pt-BR", { month: "long" }));

  const batch = db.batch(); // executar em lote

  for (let dia = 1; dia <= 30; dia++) {
    const data = new Date(ano, mes, dia, 12, 0, 0); // meio-dia pra cada dia
    const valor = gerarValorAleatório(320, 25);

    const docRef = collection.doc(); // gera ID automático
    batch.set(docRef, {
      valor,
      data,
    });

    console.log(`✅ Dia ${dia.toString().padStart(2, "0")} => R$${valor}`);
  }

  await batch.commit();
  console.log("✨ Mock de 30 dias inserido com sucesso!");
}

popularMock()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Erro ao inserir mock:", error);
    process.exit(1);
  });