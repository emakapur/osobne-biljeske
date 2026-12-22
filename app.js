import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjWn-6e0ut5lpvY04LTLHDwoi_ECn7krs",
  authDomain: "osobne-biljeske.firebaseapp.com",
  projectId: "osobne-biljeske",
  storageBucket: "osobne-biljeske.firebasestorage.app",
  messagingSenderId: "173265325445",
  appId: "1:173265325445:web:588da62168efed348b88ec",
  measurementId: "G-9KLFXLHCT5"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

const googleBtn = document.getElementById("google-btn");
const logoutBtn = document.getElementById("logout-btn");
const userInfo = document.getElementById("user-info");
const guestView = document.getElementById("guest-view");
const protectedView = document.getElementById("protected-view");
const statusMsg = document.getElementById("status-msg");

const formHeading = document.getElementById("form-heading");
const noteForm = document.getElementById("note-form");
const noteTitle = document.getElementById("note-title");
const noteCategory = document.getElementById("note-category");
const noteContent = document.getElementById("note-content");
const saveBtn = document.getElementById("save-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const searchInput = document.getElementById("search-input");
const notesGrid = document.getElementById("notes-grid");

let unsubscribeNotes = null;
let allNotes = [];
let editingNoteId = null;

function setStatus(text, isError = false) {
  statusMsg.textContent = text;
  statusMsg.style.color = isError ? "#f87171" : "#fde047";
}

function escapeHtml(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function resetForm() {
  editingNoteId = null;
  noteForm.reset();
  formHeading.textContent = "Nova bilješka";
  saveBtn.textContent = "Spremi bilješku";
  cancelEditBtn.style.display = "none";
}

function formatDate(timestamp) {
  if (!timestamp || !timestamp.toDate) return "Upravo sada";
  return timestamp.toDate().toLocaleString("bs-BA", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

function renderNotes() {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = allNotes.filter(
    (n) =>
      (n.title || "").toLowerCase().includes(term) ||
      (n.content || "").toLowerCase().includes(term) ||
      (n.category || "").toLowerCase().includes(term)
  );

  notesGrid.innerHTML = "";
  if (filtered.length === 0) {
    notesGrid.innerHTML = `<p class="note-meta">${
      term ? "Nema bilješki koje odgovaraju pretrazi." : "Još nemaš nijednu bilješku. Dodaj prvu iznad!"
    }</p>`;
    return;
  }

  filtered.forEach((note) => {
    const card = document.createElement("article");
    card.className = "note-card";
    card.innerHTML = `
      <div>
        <div class="note-meta">
          <span class="note-badge">${escapeHtml(note.category || "Općenito")}</span>
          <span>${escapeHtml(formatDate(note.updatedAt || note.createdAt))}</span>
        </div>
        <h3>${escapeHtml(note.title || "")}</h3>
        <p class="note-text">${escapeHtml(note.content || "")}</p>
      </div>
      <div class="note-actions">
        <button class="btn btn-secondary btn-small edit-btn" type="button">Uredi</button>
        <button class="btn btn-danger btn-small delete-btn" type="button">Obriši</button>
      </div>
    `;

    card.querySelector(".edit-btn").addEventListener("click", () => {
      editingNoteId = note.id;
      noteTitle.value = note.title || "";
      noteCategory.value = note.category || "Općenito";
      noteContent.value = note.content || "";
      formHeading.textContent = "Uredi bilješku";
      saveBtn.textContent = "Spremi izmjene";
      cancelEditBtn.style.display = "inline-block";
      noteTitle.focus();
    });

    card.querySelector(".delete-btn").addEventListener("click", async () => {
      try {
        await deleteDoc(doc(db, "notes", note.id));
        if (editingNoteId === note.id) resetForm();
      } catch (err) {
        setStatus(`Greška pri brisanju: ${err.message}`, true);
      }
    });

    notesGrid.appendChild(card);
  });
}

googleBtn.addEventListener("click", async () => {
  try {
    setStatus("");
    await signInWithPopup(auth, googleProvider);
  } catch (err) {
    setStatus(`Greška pri Google prijavi: ${err.message}`, true);
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    setStatus("");
    await signOut(auth);
  } catch (err) {
    setStatus(`Greška pri odjavi: ${err.message}`, true);
  }
});

cancelEditBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderNotes);

onAuthStateChanged(auth, (user) => {
  if (unsubscribeNotes) {
    unsubscribeNotes();
    unsubscribeNotes = null;
  }

  if (user) {
    const fallbackAvatar =
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="#38bdf8"/><text x="50%" y="56%" dominant-baseline="middle" text-anchor="middle" font-size="28" fill="#0f172a" font-family="sans-serif">${(user.displayName || user.email || "U")[0].toUpperCase()}</text></svg>`
      );

    userInfo.innerHTML = `
      <img class="avatar" src="${escapeHtml(user.photoURL || fallbackAvatar)}" alt="Avatar" />
      <div>
        <div>Dobrodošla, <b>${escapeHtml(user.displayName || "Korisnik")}</b></div>
        <div class="note-meta">${escapeHtml(user.email || "Bez emaila")}</div>
      </div>
    `;

    googleBtn.style.display = "none";
    logoutBtn.style.display = "inline-block";
    guestView.style.display = "none";
    protectedView.style.display = "grid";

    subscribeToUserNotes(user.uid);
  } else {
    allNotes = [];
    resetForm();
    userInfo.textContent = "Niste prijavljeni.";
    googleBtn.style.display = "inline-block";
    logoutBtn.style.display = "none";
    guestView.style.display = "block";
    protectedView.style.display = "none";
    notesGrid.innerHTML = "";
  }
});

function subscribeToUserNotes(uid) {
  const q = query(
    collection(db, "notes"),
    where("uid", "==", uid)
  );

  unsubscribeNotes = onSnapshot(
    q,
    (snapshot) => {
      setStatus("");
      allNotes = snapshot.docs
        .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      renderNotes();
    },
    (err) => {
      setStatus(`Firestore greška: ${err.code || ""} ${err.message}`, true);
    }
  );
}

noteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = auth.currentUser;
  if (!user) return;

  const title = noteTitle.value.trim();
  const content = noteContent.value.trim();
  const category = noteCategory.value;
  if (!title || !content) return;

  try {
    setStatus("");
    if (editingNoteId) {
      await updateDoc(doc(db, "notes", editingNoteId), {
        title, content, category, updatedAt: serverTimestamp()
      });
    } else {
      await addDoc(collection(db, "notes"), {
        uid: user.uid, title, content, category,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp()
      });
    }
    resetForm();
  } catch (err) {
    setStatus(`Greška pri spremanju: ${err.message}`, true);
  }
});
