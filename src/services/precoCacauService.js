// @ts-nocheck
import db from "./firebaseService.js";
const collection = db.collection("preco_cacau");

function toDateIfTimestamp(value) {
  // se for Firestore Timestamp (obj com toDate), converte pra Date
  if (value && typeof value.toDate === "function") return value.toDate();
  return value;
}

export async function adicionarValorCacau(valor) {
  if (valor === undefined || valor === null) throw new Error("Valor do dia é obrigatório.");

  const data = new Date(); // salva como Date (Firestore converterá pra Timestamp)
  const docRef = await collection.add({ valor, data });
  return { id: docRef.id, valor, data };
}

export async function obterValorDoDia() {
  // cria cópias seguras das datas
  const agora = new Date();
  const inicioDoDia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 0, 0, 0, 0);
  const fimDoDia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), 23, 59, 59, 999);

  // Se você salvou 'data' como Date/Timestamp, use Date aqui (não toISOString).
  const snapshot = await collection
    .where("data", ">=", inicioDoDia)
    .where("data", "<=", fimDoDia)
    .orderBy("data", "desc")
    .limit(1)
    .get();

  // snapshot existe sempre; cheque se está vazio
  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  const dataDoc = doc.data();
  // garante que 'data' seja Date
  dataDoc.data = toDateIfTimestamp(dataDoc.data);

  return { id: doc.id, ...dataDoc };
}

export async function obterHistoricoDaSemana() {
  const hoje = new Date();
  const seteDiasAtras = new Date();
  seteDiasAtras.setDate(hoje.getDate() - 6); // últimos 7 dias incluindo hoje
  seteDiasAtras.setHours(0, 0, 0, 0);

  const snapshot = await collection
    .where("data", ">=", seteDiasAtras)
    .orderBy("data", "asc")
    .get();

  if (snapshot.empty) return [];

  return snapshot.docs.map(doc => {
    const d = doc.data();
    const dataReal = toDateIfTimestamp(d.data) || new Date(d.data); // caso esteja string
    return {
      id: doc.id,
      dia: dataReal.toLocaleDateString("pt-BR", { weekday: "long" }),
      data: dataReal,
      valor: d.valor,
    };
  });
}

export async function obterHistoricoDoMes() {
  const hoje = new Date();
  const inicioDoMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1, 0, 0, 0, 0);

  const snapshot = await collection
    .where("data", ">=", inicioDoMes)
    .orderBy("data", "asc")
    .get();

  if (snapshot.empty) return [];

  const docs = snapshot.docs.map(doc => {
    const d = doc.data();
    const dataReal = toDateIfTimestamp(d.data) || new Date(d.data);
    return { id: doc.id, data: dataReal, valor: d.valor };
  });

  // Agrupar por semanas do mês (Semana 1: dias 1-7, etc.)
  const semanas = [1, 2, 3, 4].map((n) => {
    const inicioDia = (n - 1) * 7 + 1;
    const fimDia = n * 7;
    const grupo = docs.filter(item => {
      const day = item.data.getDate();
      return day >= inicioDia && day <= fimDia;
    });
    const media = grupo.length
      ? grupo.reduce((s, it) => s + Number(it.valor), 0) / grupo.length
      : 0;
    return { semana: `Semana ${n}`, media: Number(media.toFixed(2)), itens: grupo };
  });

  return semanas;
}
