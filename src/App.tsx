import { DistroProvider } from "./context/DistroContext";
import { LanguageProvider } from "./context/LanguageContext";
import Home from "./pages/Home";

function App() {
  return (
    <LanguageProvider>
      <DistroProvider>
        <Home />
      </DistroProvider>
    </LanguageProvider>
  );
}

export default App;
