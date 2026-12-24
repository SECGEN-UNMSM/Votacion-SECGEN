import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { RankingVotosCandidato } from "@/components/CardsRankingVotos/tablaVotosCandidato";
import { mockCandidatosOrdenados } from "@/lib/mocks";

jest.mock("@/components/ui/scroll-area", () => ({
  ScrollArea: ({
    children,
    className,
  }: {
    children: React.ReactNode;
    className?: string;
  }) => (
    <div data-testid="scroll-area-mock" className={className}>
      {children}
    </div>
  ),
}));

jest.mock("lucide-react", () => ({
  ...jest.requireActual("lucide-react"),
  LoaderCircle: () => <div data-testid="loader-mock" />,
}));

describe("RankingVotosCandidato", () => {
  it("Debería mostrar el spinner de carga cuando loadingRanking es true", () => {
    render(
      <RankingVotosCandidato
        loadingRanking={true}
        candidatosOrdenados={[]}
        state={true}
      />
    );

    expect(screen.getByTestId("loader-mock")).toBeInTheDocument();
    expect(screen.getByText("Cargando datos...")).toBeInTheDocument();
    expect(screen.queryByTestId("scroll-area-mock")).not.toBeInTheDocument();
  });

  it("Debería ocultar o mostrar los votos según el valor de state", () => {
    const { rerender } = render(
      <RankingVotosCandidato
        loadingRanking={false}
        candidatosOrdenados={mockCandidatosOrdenados}
        state={false}
      />
    );
    expect(screen.getByTestId("scroll-area-mock")).toHaveClass("opacity-0");

    rerender(
      <RankingVotosCandidato
        loadingRanking={false}
        candidatosOrdenados={mockCandidatosOrdenados}
        state={true}
      />
    );
    expect(screen.getByTestId("scroll-area-mock")).toHaveClass("opacity-100");
  });

  it("Debería renderizar la lista de candidatos cuando se tiene datos", () => {
    render(
      <RankingVotosCandidato
        loadingRanking={false}
        candidatosOrdenados={mockCandidatosOrdenados}
        state={true}
      />
    );

    expect(screen.getByTestId("scroll-area-mock")).toBeInTheDocument();
    expect(screen.queryByText("Cargando datos...")).not.toBeInTheDocument();
  });

  it("Debería mostrar la información de cada candidato", () => {
    render(
      <RankingVotosCandidato
        loadingRanking={false}
        candidatosOrdenados={mockCandidatosOrdenados}
        state={true}
      />
    );

    const items = screen
      .getByTestId("scroll-area-mock")
      .querySelectorAll(".flex.justify-between.items-center");
    expect(items).toHaveLength(mockCandidatosOrdenados.length);

    const primerItem = items[0];
    expect(primerItem).toHaveTextContent("13");
    expect(primerItem).toHaveTextContent("Juan Carlos");
    expect(primerItem).toHaveTextContent("15");

    const segundoItem = items[1];
    expect(segundoItem).toHaveTextContent("04");
    expect(segundoItem).toHaveTextContent("María Fernanda");
    expect(segundoItem).toHaveTextContent("13");

    const tercerItem = items[2];
    expect(tercerItem).toHaveTextContent("01");
    expect(tercerItem).toHaveTextContent("Ana López");
    expect(tercerItem).toHaveTextContent("9");
  });

  it("Debería renderizar una lista vacía si candidatosOrdenados está vacío", () => {
    render(
      <RankingVotosCandidato
        loadingRanking={false}
        candidatosOrdenados={[]}
        state={true}
      />
    );

    expect(screen.getByTestId("scroll-area-mock")).toBeInTheDocument();

    const items = screen
      .getByTestId("scroll-area-mock")
      .querySelector(".flex.justify-between.items-center");
    expect(items).toBeNull();
  });
});
