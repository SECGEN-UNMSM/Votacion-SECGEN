import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";

import ReportesPage from "../../app/reportes/page";
import { AppInitWrapper } from "@/components/AppInitWrapper";
import { getAsambleistas } from "@/api/apiAsambleista";
import { getCandidatos } from "@/api/apiCandidato";
import { getRankings } from "@/api/apiVotos";

/*Llamadas a API's */

jest.mock("@/api/apiVotos", () => ({
  getRankings: jest.fn().mockResolvedValue([]),
  registrarVotos: jest.fn(),
  reiniciarVotos: jest.fn(),
}));

jest.mock("@/api/apiCandidato", () => ({
  getCandidatos: jest.fn().mockResolvedValue([]),
}));

jest.mock("@/api/apiAsambleista", () => ({
  getAsambleistas: jest.fn().mockResolvedValue([]),
}));

/*Hooks */

jest.mock("@/hooks/useTheme", () => ({
  useTheme: () => ({ isDark: false, toggleDarkMode: jest.fn() }),
}));

/*Componentes */
jest.mock("@/components/ToggleDarkMode", () => ({
  ToggleDarkMode: () => <div data-testid="toggle-dark-mode" />,
}));

describe("ReportPage", () => {
  beforeEach(() => {
    window.matchMedia = jest.fn().mockReturnValue({ matches: false });
    Storage.prototype.getItem = jest.fn((key) => {
      if (key === "auth-token") return "fake-token";
      return null;
    });
  });

  it("Debería de renderizar la página de reportes", async () => {
    render(
      <AppInitWrapper>
        <ReportesPage></ReportesPage>
      </AppInitWrapper>
    );

    expect(
      screen.getByRole("heading", { name: /reportes del proceso de votación/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /ir a inicio/i })
    ).toBeInTheDocument();

    // Espera a que termine la carga inicial de los stores
    await waitFor(() => {
      expect(screen.queryByText(/cargando datos/i)).not.toBeInTheDocument();
    });
    expect(getAsambleistas).toHaveBeenCalledTimes(1);
    expect(getCandidatos).toHaveBeenCalledTimes(1);
    expect(getRankings).toHaveBeenCalledTimes(1);
  });
});
