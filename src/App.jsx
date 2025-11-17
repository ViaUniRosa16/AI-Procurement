import { useState } from "react";
import { Home, Folder, User, LogIn } from "lucide-react";
import ProcurementAssistant from "./ProcurementAssistant";


export default function App() {
  const [activePage, setActivePage] = useState("assistant");
  const [dark, setDark] = useState(false); // toggle dark mode

  return (
    <div className="flex h-screen">

      {/* Main Content */}
      <main className="flex-1 bg-gray-50 overflow-y-auto">
        {activePage === "assistant" && <ProcurementAssistant />}
        {activePage === "procurement" && <MyProcurement />}
      </main>
    </div>
  );
}
