import path from "path";
import { parseGastosCsv } from "../src/batch/parse-gastos-csv";

describe("parseGastosCsv", () => {
  it("lee el archivo CSV con csv-parse", async () => {
    const csvPath = path.resolve("data", "gastos_historicos.csv");
    const registros = await parseGastosCsv(csvPath);

    expect(registros.length).toBeGreaterThan(0);
    expect(registros[0].gasto).toBeDefined();
  });
});
