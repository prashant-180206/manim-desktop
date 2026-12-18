import "./App.css";
import { Route, Routes } from "react-router-dom";
import Scene from "./pages/scene";
import Scene3D from "./pages/scene3d";
import { ManimProvider } from "./context/manimContext";
import { Scene3DProvider } from "./context/scene3dContext";


function App() {
  return (
    <ManimProvider>
      <Routes>
        <Route path="/" element={<Scene />} />
        <Route path="/scene" element={<Scene />} />
        <Route
          path="/scene3d"
          element={
            <Scene3DProvider>
              <Scene3D />
            </Scene3DProvider>
          }
        />
      </Routes>
    </ManimProvider>
  );
}

export default App;
