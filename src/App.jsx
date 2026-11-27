import { useState, useEffect } from "react";

const QUICK_PICKS = [
  { label: "Pembroke Corgi", apiPath: "pembroke" },
  { label: "Siberian Husky", apiPath: "husky" },
  { label: "Pomeranian", apiPath: "pomeranian" },
  { label: "Golden Retriever", apiPath: "retriever/golden" },
  { label: "Beagle", apiPath: "beagle" },
  { label: "Toy Poodle", apiPath: "poodle/toy" },
];

function formatBreedLabel(breed, subBreed = "") {
  const combined = subBreed ? `${subBreed} ${breed}` : breed;
  return combined
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function SearchIcon({ size = 18, color = "#b45309" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0 }}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

export default function App() {
  const [allBreeds, setAllBreeds] = useState([]);
  const [query, setQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedBreed, setSelectedBreed] = useState(null);
  const [dogImage, setDogImage] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const root = document.getElementById("root");
    document.body.style.margin = "0";
    document.body.style.background = "#fffbeb";
    if (root) {
      root.style.maxWidth = "100%";
      root.style.width = "100%";
      root.style.margin = "0";
      root.style.padding = "0";
      root.style.border = "none";
    }
  }, []);

  useEffect(() => {
    async function loadBreeds() {
      try {
        const res = await fetch("https://dog.ceo/api/breeds/list/all");
        const data = await res.json();
        if (data.status === "success" && data.message) {
          const list = [];
          Object.entries(data.message).forEach(([breed, subBreeds]) => {
            if (Array.isArray(subBreeds) && subBreeds.length > 0) {
              subBreeds.forEach((sub) => {
                list.push({
                  label: formatBreedLabel(breed, sub),
                  apiPath: `${breed}/${sub}`,
                });
              });
            } else {
              list.push({
                label: formatBreedLabel(breed),
                apiPath: breed,
              });
            }
          });
          setAllBreeds(list);
        }
      } catch {
        setError("Unable to load dog breeds. Please check your internet connection.");
      }
    }
    loadBreeds();
  }, []);

  const filteredBreeds = query.trim()
    ? allBreeds
        .filter((item) =>
          item.label.toLowerCase().includes(query.trim().toLowerCase())
        )
        .slice(0, 8)
    : [];

  async function fetchDescription(breedName) {
    const candidates = [`${breedName} dog`, breedName];
    for (const title of candidates) {
      try {
        const res = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
            title
          )}`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.extract && data.type !== "disambiguation") {
            return data.extract;
          }
        }
      } catch {
        // try next title
      }
    }
    return `The ${breedName} is a popular dog breed admired for its distinct appearance, intelligence, and loyal personality.`;
  }

  async function handleFetch(breedObj = null) {
    const target =
      breedObj ||
      allBreeds.find(
        (b) => b.label.toLowerCase() === query.trim().toLowerCase()
      ) ||
      filteredBreeds[0];

    if (!target) {
      setError("Please type or choose a valid dog breed from the list.");
      return;
    }

    setQuery(target.label);
    setShowDropdown(false);
    setLoading(true);
    setError("");

    try {
      const [imgRes, descText] = await Promise.all([
        fetch(`https://dog.ceo/api/breed/${target.apiPath}/images/random`),
        fetchDescription(target.label),
      ]);

      const imgData = await imgRes.json();
      if (imgData.status !== "success") {
        throw new Error("Photo fetch failed");
      }

      setSelectedBreed(target);
      setDogImage(imgData.message);
      setDescription(descText);
    } catch {
      setError("Failed to fetch dog image and info. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "linear-gradient(180deg, #fef3c7 0%, #fffbeb 45%, #ffffff 100%)",
        color: "#451a03",
        fontFamily: "system-ui, -apple-system, sans-serif",
        padding: "2.5rem 1rem",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: "820px", margin: "0 auto" }}>
        {/* Header Badge & Title */}
        <div style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          <span
            style={{
              display: "inline-block",
              background: "#fde68a",
              color: "#92400e",
              fontSize: "0.8rem",
              fontWeight: 700,
              padding: "0.3rem 0.85rem",
              borderRadius: "999px",
              marginBottom: "0.65rem",
              letterSpacing: "0.03em",
            }}
          >
            PetApp Marinas
          </span>
          <h1
            style={{
              fontSize: "2.2rem",
              fontWeight: 800,
              margin: "0 0 0.45rem",
              color: "#78350f",
            }}
          >
            Dog Breed Explorer
          </h1>
          <p style={{ margin: 0, color: "#92400e", fontSize: "0.98rem" }}>
            Search any dog breed or tap a quick suggestion below to fetch its photo and profile.
          </p>
        </div>

        {/* Search Input + Button */}
        <div style={{ position: "relative", maxWidth: "620px", margin: "0 auto 1rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#ffffff",
              border: "2px solid #f59e0b",
              borderRadius: "999px",
              padding: "0.4rem 0.45rem 0.4rem 1.1rem",
              boxShadow: "0 6px 18px rgba(217, 119, 6, 0.12)",
            }}
          >
            <span style={{ marginRight: "0.65rem", display: "flex", alignItems: "center" }}>
              <SearchIcon size={18} color="#d97706" />
            </span>
            <input
              type="text"
              placeholder="Type a dog breed (e.g. Husky, Poodle, Beagle)..."
              value={query}
              onFocus={() => setShowDropdown(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleFetch();
                }
              }}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: "0.98rem",
                color: "#451a03",
                background: "transparent",
              }}
            />
            <button
              type="button"
              onClick={() => handleFetch()}
              disabled={loading}
              style={{
                background: "#d97706",
                color: "#ffffff",
                border: "none",
                borderRadius: "999px",
                padding: "0.65rem 1.4rem",
                fontWeight: 700,
                fontSize: "0.92rem",
                cursor: "pointer",
              }}
            >
              {loading ? "Loading..." : "Fetch Breed"}
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && filteredBreeds.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "calc(100% + 8px)",
                left: "12px",
                right: "12px",
                background: "#ffffff",
                border: "1px solid #fde68a",
                borderRadius: "14px",
                boxShadow: "0 12px 28px rgba(120, 53, 15, 0.12)",
                zIndex: 20,
                overflow: "hidden",
              }}
            >
              {filteredBreeds.map((item) => (
                <button
                  key={item.apiPath}
                  type="button"
                  onClick={() => handleFetch(item)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.7rem 1.1rem",
                    border: "none",
                    borderBottom: "1px solid #fef3c7",
                    background: "#ffffff",
                    color: "#78350f",
                    fontSize: "0.95rem",
                    fontWeight: 500,
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#fffbeb")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#ffffff")
                  }
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick Pick Pills */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "0.5rem",
            marginBottom: "1.75rem",
          }}
        >
          {QUICK_PICKS.map((pick) => (
            <button
              key={pick.apiPath}
              type="button"
              onClick={() => handleFetch(pick)}
              style={{
                background: "#ffffff",
                color: "#92400e",
                border: "1px solid #fcd34d",
                borderRadius: "999px",
                padding: "0.35rem 0.9rem",
                fontSize: "0.84rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {pick.label}
            </button>
          ))}
        </div>

        {error && (
          <p
            style={{
              textAlign: "center",
              color: "#dc2626",
              fontSize: "0.9rem",
              marginBottom: "1rem",
            }}
          >
            {error}
          </p>
        )}

        {/* Two-Column Split Result Card */}
        <div
          style={{
            background: "#ffffff",
            border: "1px solid #fde68a",
            borderRadius: "18px",
            boxShadow: "0 8px 24px rgba(120, 53, 15, 0.07)",
            overflow: "hidden",
          }}
        >
          {!selectedBreed || !dogImage ? (
            <div
              style={{
                padding: "3.5rem 1.5rem",
                textAlign: "center",
                color: "#b45309",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div style={{ marginBottom: "0.65rem" }}>
                <SearchIcon size={28} color="#d97706" />
              </div>
              <p style={{ margin: 0, fontSize: "0.98rem", fontWeight: 500 }}>
                Select a breed above to view its photo and breed overview.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                alignItems: "stretch",
              }}
            >
              <img
                src={dogImage}
                alt={selectedBreed.label}
                style={{
                  width: "100%",
                  height: "100%",
                  minHeight: "280px",
                  maxHeight: "380px",
                  objectFit: "cover",
                  display: "block",
                }}
              />

              <div
                style={{
                  padding: "1.6rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1rem",
                }}
              >
                <div>
                  <span
                    style={{
                      display: "inline-block",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "#d97706",
                      marginBottom: "0.35rem",
                    }}
                  >
                    Breed Profile
                  </span>
                  <h2
                    style={{
                      margin: "0 0 0.75rem",
                      fontSize: "1.6rem",
                      color: "#451a03",
                    }}
                  >
                    {selectedBreed.label}
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      color: "#78350f",
                      lineHeight: 1.65,
                      fontSize: "0.95rem",
                    }}
                  >
                    {description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleFetch(selectedBreed)}
                    disabled={loading}
                    style={{
                      background: "#fef3c7",
                      color: "#92400e",
                      border: "1px solid #fcd34d",
                      borderRadius: "10px",
                      padding: "0.55rem 1.1rem",
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      cursor: "pointer",
                    }}
                  >
                    {loading ? "Loading..." : "Fetch Another Photo"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}