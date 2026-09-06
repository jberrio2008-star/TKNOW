import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

test("renders TKNOW login screen", () => {
  localStorage.clear();
  render(<App />);
  expect(screen.getByRole("heading", { name: /tknow/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /entrar como invitado/i })).toBeInTheDocument();
});

test("shows the galaxy map and daily mission overview in the student dashboard", async () => {
  localStorage.clear();
  const user = userEvent.setup();
  render(<App />);

  await user.click(screen.getByRole("button", { name: /probar como invitado/i }));
  await user.click(screen.getByRole("button", { name: /entrar ahora/i }));

  expect(screen.getByText(/mapa del universo/i)).toBeInTheDocument();
  expect(screen.getByText(/misión diaria/i)).toBeInTheDocument();
  expect(screen.getByText(/nave estelar/i)).toBeInTheDocument();
});
