import { describe, expect, it } from "vitest";
import { formatGs } from "@/lib/formatters/currency";

describe("formatGs", () => {
  it("formatea guaraníes paraguayos con prefijo, separador de miles con punto y sin centavos", () => {
    expect(formatGs(5000000)).toBe("Gs 5.000.000");
    expect(formatGs(12500.49)).toBe("Gs 12.500");
  });
});
