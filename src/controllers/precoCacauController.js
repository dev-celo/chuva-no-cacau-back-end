// @ts-ignore
import * as precoCacauService from "../services/precoCacauService.js";

// @ts-ignore
export async function criar(req, res) {
  try {
    const { valor } = req.body;
  
    if (!valor) {
      return res.status(400).json({error: "Informe o valor da cotação."})
    }

    const result = await precoCacauService.adicionarValorCacau(valor);

    return res.status(201).json(result);
  } catch(error) {
    // @ts-ignore
    res.status(500).json({ error: error.message });
  }
}

// @ts-ignore
export async function listar(req, res) {
  try {
    const valorDoDia = await precoCacauService.obterValorDoDia();
    const historicoDaSemana = await precoCacauService.obterHistoricoDaSemana();
    const historicoDoMes = await precoCacauService.obterHistoricoDoMes();

    return res.status(200).json({
      // @ts-ignore
      valorDoDia: valorDoDia ? valorDoDia?.valor : null,
      historicoDaSemana,
      historicoDoMes,
    });
  } catch (error) {
    console.error("Erro ao listar cotações:", error);
    res.status(500).json({ error: "Erro ao buscar cotações." });
  }
}