import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";

export default function Navbar() {
  return (
    <div className="flex justify-between items-center p-4 bg-blue-600 text-white">
      <h1 className="font-bold">Dev Tracker</h1>
      <button onClick={() => signOut(auth)}>Logout</button>
    </div>
  );
}
