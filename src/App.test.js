import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders TKNOW login screen", () => {
  localStorage.clear();
  render(<App />);
  expect(screen.getByRole("heading", { name: /tknow/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /entrar como invitado/i })).toBeInTheDocument();
});
