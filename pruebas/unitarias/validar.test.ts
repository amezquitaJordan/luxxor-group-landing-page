import { describe, expect, it } from "vitest";
import { efectoSiApagada, pendientesDeValidar, segunBandera, validar, type NombreValidar } from "@/config/validar";

const AVISO = "Si activaste una bandera, actualiza esta prueba en el mismo commit y deja la evidencia de validación";

const esperadas: NombreValidar[] = [
  "arroyoHondoDatos",
  "fotoCubiertaCurva",
  "peritajeAlcancePasos",
  "faqCobertura",
  "matriculasProfesionales",
  "piesDeFotoGaleria",
  "portadaNuevaAprobada",
];

describe("config/validar", () => {
  it("define exactamente las banderas acordadas", () => {
    expect(Object.keys(validar).sort(), AVISO).toEqual([...esperadas].sort());
  });

  it("todas están apagadas: ningún dato por validar se publica sin confirmación", () => {
    for (const nombre of esperadas) expect(validar[nombre], `${nombre}: ${AVISO}`).toBe(false);
    expect(pendientesDeValidar(), AVISO).toHaveLength(esperadas.length);
  });

  it("cada bandera documenta qué se oculta al estar apagada", () => {
    expect(Object.keys(efectoSiApagada).sort()).toEqual([...esperadas].sort());
    for (const texto of Object.values(efectoSiApagada)) expect(texto.length).toBeGreaterThan(10);
  });

  it("segunBandera devuelve el dato solo con la bandera encendida", () => {
    expect(segunBandera(true, "2019")).toBe("2019");
    expect(segunBandera(false, "2019")).toBeNull();
    expect(segunBandera(false, "2019", "—")).toBe("—");
  });

  it("pendientesDeValidar omite las banderas encendidas", () => {
    const estado = { ...validar, faqCobertura: true } as Record<NombreValidar, boolean>;
    expect(pendientesDeValidar(estado)).not.toContain("faqCobertura");
    expect(pendientesDeValidar(estado)).toHaveLength(esperadas.length - 1);
  });
});
