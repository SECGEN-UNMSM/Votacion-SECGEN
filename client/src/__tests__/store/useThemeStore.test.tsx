import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import { render, screen, act } from "@testing-library/react";
import { AppInitWrapper } from "@/components/AppInitWrapper";
import { useTheme } from "@/hooks/useTheme";
import { useThemeStore } from "@/store/useThemeStore";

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

let localStorageMock: { [key: string]: string } = {};

const mockLocalStorage = {
  getItem: (key: string) => localStorageMock[key] || null,
  setItem: (key: string, value: string) => {
    localStorageMock[key] = value;
  },
  removeItem: (key: string) => {
    delete localStorageMock[key];
  },
  clear: () => {
    localStorageMock = {};
  },
};

Object.defineProperty(window, "localStorage", {
  value: mockLocalStorage,
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

/**
 * Componente que consume el store del tema
 */
const TestThemeComponent = () => {
  const { isDark, toggleDarkMode } = useTheme();

  return (
    <div>
      <span data-testid="is-dark-value">{isDark ? "true" : "false"}</span>
      <button onClick={toggleDarkMode}>Toggle Theme</button>
    </div>
  );
};

// AppInitWrapper inicializa el tema y carga los datos al montarse
const renderWithWrapper = async () => {
  await act(async () => {
    render(
      <AppInitWrapper>
        <TestThemeComponent />
      </AppInitWrapper>
    );
  });
};

describe("useThemeStore", () => {
  beforeEach(() => {
    mockLocalStorage.clear();
    useThemeStore.setState({ isDark: false });
    (window.matchMedia as jest.Mock).mockClear();

    document.documentElement.className = "";
  });

  it("Debería inicializar en modo oscuro si 'dark' está en localStorage", async () => {
    mockLocalStorage.setItem("theme", "dark");
    await renderWithWrapper();

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("true");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("Debería inicializar en modo claro si 'light' está en localStorage", async () => {
    mockLocalStorage.setItem("theme", "light");
    await renderWithWrapper();

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("false");
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("Debería inicializar en modo oscuro si el sistema lo prefiere y no hay nada en localStorage", async () => {
    (window.matchMedia as jest.Mock).mockReturnValueOnce({ matches: true });
    await renderWithWrapper();

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("true");
    expect(document.documentElement).toHaveClass("dark");
  });

  it("Debería inicializar en modo claro por defecto", async () => {
    await renderWithWrapper();

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("false");
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("Debería cambiar a modo oscuro cuando se llama al boton toggle", async () => {
    const user = userEvent.setup();
    await renderWithWrapper();

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("false");
    expect(document.documentElement).not.toHaveClass("dark");

    const toggleButton = screen.getByRole("button", { name: /toggle theme/i });

    await act(async () => {
      await user.click(toggleButton);
    });

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("true");
    expect(document.documentElement).toHaveClass("dark");
    expect(mockLocalStorage.getItem("theme")).toBe("dark");
  });

  it("Debería cambiar a modo claro cuando se llama al boton del toggle desde el modo oscuro", async () => {
    mockLocalStorage.setItem("theme", "dark");
    const user = userEvent.setup();
    await renderWithWrapper();

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("true");

    const toggleButton = screen.getByRole("button", { name: /toggle theme/i });

    await act(async () => {
      await user.click(toggleButton);
    });

    expect(screen.getByTestId("is-dark-value")).toHaveTextContent("false");
    expect(document.documentElement).not.toHaveClass("dark");
    expect(mockLocalStorage.getItem("theme")).toBe("light");
  });

  it("Debería renderizar los hijos una vez montado", async () => {
    await renderWithWrapper();

    expect(
      screen.getByRole("button", { name: /toggle theme/i })
    ).toBeInTheDocument();
  });
});
