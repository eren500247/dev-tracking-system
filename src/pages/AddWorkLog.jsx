import {
  addDoc,
  collection,
  serverTimestamp,
  updateDoc,
  doc,
  increment,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function AddWorkLog() {
  const { user } = useAuth();
  const [hours, setHours] = useState("");
  const [description, setDescription] = useState("");
  const numericAmount = Number(amount);

  if (!numericAmount || numericAmount <= 0) {
    setError("Please enter a valid time amount");
    return;
  }

  const finalHours = unit === "minutes" ? numericAmount / 60 : numericAmount;

  const submitLog = async () => {
    await addDoc(collection(db, "workLogs"), {
      userId: user.uid,
      hours: finalHours,
      description,
      date: new Date().toISOString().slice(0, 10),
      createdAt: serverTimestamp(),
    });

    await updateDoc(doc(db, "users", user.uid), {
      totalHours: increment(finalHours),
    });

    setAmount("");
    setUnit("hours");
    setDesc("");

    setHours("");
    setDescription("");
  };

  return (
    <div>
      <h3>Add Today’s Work</h3>
      <input
        type="number"
        placeholder="Hours worked"
        value={hours}
        onChange={(e) => setHours(e.target.value)}
      />
      <textarea
        placeholder="Work description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <button onClick={submitLog}>Add</button>
    </div>
  );
}
