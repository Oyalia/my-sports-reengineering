import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { EventBadge, FormBadge } from "@/components/matches/detail/MatchPrimitives";

describe("MatchPrimitives Components", () => {
  it("renders unambiguous Ukrainian labels for W, D, and L in FormBadge", () => {
    const { rerender } = render(<FormBadge char="W" />);
    expect(screen.getByText("В")).toHaveAttribute("title", "Виграш");

    rerender(<FormBadge char="D" />);
    expect(screen.getByText("Н")).toHaveAttribute("title", "Нічия");

    rerender(<FormBadge char="L" />);
    expect(screen.getByText("П")).toHaveAttribute("title", "Поразка");
  });

  it("renders EventBadge for goal and substitution events", () => {
    const { rerender } = render(
      <EventBadge
        event={{
          id: "ev-1",
          matchId: "m-1",
          type: "GOAL",
          minute: 42,
          team: "HOME",
          playerName: "Dovbyk",
          player2Name: null,
        }}
      />
    );
    expect(screen.getByText("Гол!")).toBeInTheDocument();
    expect(screen.getByText("Dovbyk")).toBeInTheDocument();

    rerender(
      <EventBadge
        event={{
          id: "ev-2",
          matchId: "m-1",
          type: "SUBSTITUTION",
          minute: 70,
          team: "AWAY",
          playerName: "Player Out",
          player2Name: "Player In",
        }}
      />
    );
    expect(screen.getByText("Заміна")).toBeInTheDocument();
    expect(screen.getByText("↑ Player In")).toBeInTheDocument();
  });

  it("renders nothing when EventBadge receives null", () => {
    const { container } = render(<EventBadge event={null} />);
    expect(container.firstChild).toBeNull();
  });
});
