import { describe, expect, it } from "vitest";
import { saludar } from "./index";

describe("saludar", () => {
	it("saluda por nombre", () => {
		expect(saludar("Atalaya")).toBe("Hola, Atalaya");
	});
});
