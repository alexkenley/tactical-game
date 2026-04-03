import { Link } from "react-router-dom";

export function Header() {
  return (
    <header className="header">
      <h1>Test App</h1>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/todos">Todos</Link>
        <Link to="/about">About</Link>
      </nav>
    </header>
  );
}
// Test edit from coding assistant
