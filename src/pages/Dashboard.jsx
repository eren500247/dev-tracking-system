import { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  updateDoc,
  doc,
  increment,
  serverTimestamp,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

export default function Dashboard() {
  const { user } = useAuth();

  const [logs, setLogs] = useState([]);
  const [totalHours, setTotalHours] = useState(0);
  // const [hours, setHours] = useState("");
  const [amount, setAmount] = useState("");
  const [unit, setUnit] = useState("hours"); // "hours" | "minutes"

  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);

    const userSnap = await getDoc(doc(db, "users", user.uid));
    if (userSnap.exists()) {
      setTotalHours(userSnap.data().totalHours || 0);
    }

    const logsSnap = await getDocs(
      query(collection(db, "workLogs"), where("userId", "==", user.uid))
    );

    const sortedLogs = logsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => b.date.localeCompare(a.date));

    setLogs(sortedLogs);
    setLoading(false);
  };

  useEffect(() => {
    if (user) loadDashboard();
  }, [user]);
  const addWorkLog = async () => {
    setError("");

    const numericAmount = Number(amount);

    if (!numericAmount || numericAmount <= 0 || !desc.trim()) {
      setError("Please enter valid time and description");
      return;
    }

    const finalHours = unit === "minutes" ? numericAmount / 60 : numericAmount;

    setSaving(true);
    const today = new Date().toISOString().slice(0, 10);

    await addDoc(collection(db, "workLogs"), {
      userId: user.uid,
      hours: finalHours,
      description: desc.trim(),
      date: today,
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "users", user.uid), {
      totalHours: increment(finalHours),
    });

    setAmount("");
    setUnit("hours");
    setDesc("");
    setSaving(false);

    await loadDashboard();
  };

  const formatHours = (hours) => {
    if (!hours || hours <= 0) return "0";

    const totalMinutes = Math.round(hours * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;

    if (h > 0 && m > 0) return `${h} h ${m} min`;
    if (h > 0) return `${h} h`;
    return `${m} min`;
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center text-lg font-semibold">
        Loading dashboard...
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <div className="bg-gray-100 min-h-screen p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">Developer Dashboard</h1>
            <div className="bg-white px-6 py-3 rounded-xl shadow">
              <p className="text-sm text-gray-500">Total Hours</p>
              <p className="text-2xl font-bold text-blue-600">{totalHours}</p>
            </div>
          </div>


          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Add Today’s Work</h2>

            {error && <p className="text-red-500 mb-3 text-sm">{error}</p>}

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

              <div className="flex gap-3">
                <input
                  type="number"
                  min="1"
                  placeholder="Amount"
                  className="border rounded-lg p-3 w-full"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />

                <select
                  className="border rounded-lg p-3"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="hours">Hours</option>
                  <option value="minutes">Minutes</option>
                </select>
              </div>

              <input
                type="text"
                placeholder="Work description"
                className="border rounded-lg p-3 md:col-span-2"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />

              <button
                onClick={addWorkLog}
                disabled={saving}
                className="bg-blue-600 text-white rounded-lg font-semibold
  hover:bg-blue-700 disabled:opacity-60
  px-3 py-2 sm:px-4 sm:py-3
  min-h-[40px] sm:min-h-[44px]"
              >
                {saving ? "Saving..." : "Add"}
              </button>
            </div>
          </div>

          {/* 🔹 LOGS TABLE */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Work History</h2>

            {logs.length === 0 ? (
              <p className="text-gray-500">No work logs yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="pb-2">Date</th>
                      <th className="pb-2">Hours</th>
                      <th className="pb-2">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} className="border-b hover:bg-gray-50">
                        <td className="py-3">{log.date}</td>
                        {/* <td className="py-3 font-semibold">{log.hours}</td> */}
                        <td className="py-3 font-semibold">
                          {formatHours(log.hours)}
                        </td>

                        <td className="py-3">{log.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
