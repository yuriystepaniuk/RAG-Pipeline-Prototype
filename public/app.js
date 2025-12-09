/**
 * RAG Pipeline Frontend Application
 * Handles document uploads, chat interactions, and statistics display
 */

// API base URL
const API_BASE = "/api";

// DOM elements
const fileInput = document.getElementById("fileInput");
const uploadBtn = document.getElementById("uploadBtn");
const uploadStatus = document.getElementById("uploadStatus");
const questionInput = document.getElementById("questionInput");
const askBtn = document.getElementById("askBtn");
const chatMessages = document.getElementById("chatMessages");
const documentsList = document.getElementById("documentsList");

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  loadDocuments();
  setupEventListeners();
  setupFileInputUI();
});

function setupFileInputUI() {
  const dropzone = document.getElementById("dropzone");
  const fileLabelText = document.getElementById("fileLabelText");
  if (!dropzone || !fileInput) return;

  // Update label text on file select
  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files.length > 0) {
      fileLabelText.textContent = fileInput.files[0].name;
    } else {
      fileLabelText.textContent = "Choose or drag a file here";
    }
  });

  // Drag and drop events
  ["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("dragover");
    });
  });
  dropzone.addEventListener("drop", (e) => {
    if (
      e.dataTransfer &&
      e.dataTransfer.files &&
      e.dataTransfer.files.length > 0
    ) {
      fileInput.files = e.dataTransfer.files;
      fileInput.dispatchEvent(new Event("change"));
    }
  });
}

// Setup event handlers
function setupEventListeners() {
  uploadBtn.addEventListener("click", handleUpload);
  askBtn.addEventListener("click", handleQuestion);

  questionInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleQuestion();
    }
  });
}

// Handle file upload

async function handleUpload() {
  const file = fileInput.files[0];

  if (!file) {
    showStatus("Please select a file", "error");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  try {
    uploadBtn.disabled = true;
    const originalBtnText = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<span class="upload-spinner"></span>';
    showStatus("", ""); // Clear status

    const response = await fetch(`${API_BASE}/upload`, {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (response.ok) {
      fileInput.value = "";
      // Reset dropzone label text
      const fileLabelText = document.getElementById("fileLabelText");
      if (fileLabelText) {
        fileLabelText.textContent = "Choose or drag a file here";
      }
      loadDocuments();
      showStatus(
        `File "${result.document.filename}" uploaded successfully!`,
        "success"
      );
    } else {
      showStatus(`Error: ${result.error}`, "error");
    }
  } catch (error) {
    showStatus(`Upload error: ${error.message}`, "error");
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.innerHTML = "Upload";
  }
}

/**
 * Handle question submission
 */
async function handleQuestion() {
  const question = questionInput.value.trim();

  if (!question) {
    return;
  }

  try {
    askBtn.disabled = true;
    questionInput.disabled = true;

    // Add user message
    addMessage(question, "user");
    questionInput.value = "";

    // Add loading indicator
    const loadingId = addLoadingMessage();

    const response = await fetch(`${API_BASE}/query`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ question }),
    });

    const result = await response.json();

    // Remove loading indicator
    removeMessage(loadingId);

    if (response.ok) {
      addMessage(
        result.answer,
        "assistant",
        result.sources,
        result.executionTime
      );
    } else {
      addMessage(
        `Error: ${result.error || "Failed to get response"}`,
        "assistant"
      );
    }
  } catch (error) {
    addMessage(`Connection error: ${error.message}`, "assistant");
  } finally {
    askBtn.disabled = false;
    questionInput.disabled = false;
    questionInput.focus();
  }
}

//Add message to chat

function addMessage(content, type, sources = [], executionTime = null) {
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${type}`;

  const label = type === "user" ? "👤 You" : "🤖 Assistant";

  let html = `
        <div class="message-label">${label}</div>
        <div class="message-content">${content}</div>
    `;

  if (sources && sources.length > 0) {
    html += `
            <div class="sources">
                <div class="sources-title">📚 Sources:</div>
                ${sources
                  .map(
                    (source) => `
                    <div class="source-item">
                        📄 ${source.filename} 
                        ${
                          source.chunks
                            ? `(chunks: ${source.chunks.join(", ")})`
                            : ""
                        }
                    </div>
                `
                  )
                  .join("")}
            </div>
        `;
  }

  if (executionTime) {
    html += `<div class="execution-time">⏱️ Execution time: ${executionTime}ms</div>`;
  }

  messageDiv.innerHTML = html;

  // Remove welcome message if exists
  const welcomeMsg = chatMessages.querySelector(".welcome-message");
  if (welcomeMsg) {
    welcomeMsg.remove();
  }

  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return (messageDiv.id = `msg-${Date.now()}`);
}

//Add loading indicator message

function addLoadingMessage() {
  const messageDiv = document.createElement("div");
  const loadingId = `loading-${Date.now()}`;
  messageDiv.id = loadingId;
  messageDiv.className = "message assistant";
  messageDiv.innerHTML = `
        <div class="message-label">🤖 Assistant</div>
        <div class="message-content">
            <span class="loading-spinner"></span> Searching for answers in documents...
        </div>
    `;
  chatMessages.appendChild(messageDiv);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return loadingId;
}

//Remove message by ID
function removeMessage(id) {
  const msg = document.getElementById(id);
  if (msg) {
    msg.remove();
  }
}

//Show upload status message
function showStatus(message, type) {
  if (!message) {
    uploadStatus.style.display = "none";
    uploadStatus.textContent = "";
    uploadStatus.className = "status";
    return;
  }
  uploadStatus.textContent = message;
  uploadStatus.className = `status ${type}`;
  uploadStatus.style.display = "block";
}

//Load and display documents list
async function loadDocuments() {
  try {
    const response = await fetch(`${API_BASE}/documents`);
    const data = await response.json();

    if (!data.documents || data.documents.length === 0) {
      documentsList.innerHTML =
        '<p class="empty-state">No documents uploaded yet</p>';
      return;
    }

    documentsList.innerHTML = data.documents
      .map(
        (doc) => `
            <div class="document-item">
                <div class="document-info">
                    <div class="document-name">📄 ${doc.filename}</div>
                </div>
                <div class="document-actions">
                    <button class="btn btn-danger" onclick="deleteDocument('${doc.id}')">
                        🗑️ Delete
                    </button>
                </div>
            </div>
        `
      )
      .join("");
  } catch (error) {
    console.error("Failed to load documents:", error);
    documentsList.innerHTML =
      '<p class="empty-state">Failed to load documents</p>';
  }
}

//Delete document by ID
async function deleteDocument(id) {
  if (!confirm("Are you sure you want to delete this document?")) {
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/documents/${id}`, {
      method: "DELETE",
    });

    if (response.ok) {
      loadDocuments();
      showStatus("✅ Document deleted successfully", "success");
    } else {
      const error = await response.json();
      showStatus(`Error: ${error.error}`, "error");
    }
  } catch (error) {
    showStatus(`Delete error: ${error.message}`, "error");
  }
}
