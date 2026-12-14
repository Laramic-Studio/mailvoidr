import { Route, Routes } from "react-router-dom";
import "./v3.css";
import { Shell } from "./components/Shell";
import Home from "./pages/Home";

export default function V3Site() {
  return (
    <Shell>
      <Routes>
        <Route index element={<Home />} />
      </Routes>
    </Shell>
  );
}
