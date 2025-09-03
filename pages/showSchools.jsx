// pages/showSchools.jsx
import { useEffect, useState } from "react";

export default function ShowSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSchools() {
      try {
        const res = await fetch("/api/schools");
        if (!res.ok) throw new Error("Failed to fetch schools");
        const data = await res.json();
        setSchools(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchSchools();
  }, []);

  if (loading) return <p style={{ padding: 20 }}>Loading schools...</p>;

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>School List</h1>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px",
        marginTop: "20px"
      }}>
        {schools.length > 0 ? (
          schools.map((school) => (
            <div key={school.id} style={{
              border: "1px solid #ccc", borderRadius: "10px", padding: "15px", textAlign: "center"
            }}>
              <img
                src={school.image ? `/schoolImages/${school.image}` : "/no-image.png"}
                alt={school.name}
                style={{ width: "100%", height: "150px", objectFit: "cover" }}
              />
              <h3>{school.name}</h3>
              <p>{school.address}</p>
              <p>{school.city}</p>
            </div>
          ))
        ) : (
          <p>No schools found.</p>
        )}
      </div>
    </div>
  );
}


            {/* <img
                src={school.image || "/no-image.png"}
                alt={school.name}
                style={{ width: "100%", height: "150px", objectFit: "cover" }}
              /> */}

// import { useEffect, useState } from "react";


// export default function ShowSchools() {
// const [schools, setSchools] = useState([]);


// useEffect(() => {
// fetch("/api/schools")
// .then((res) => res.json())
// .then((data) => setSchools(data));
// }, []);


// return (
// <div className="grid-container">
// {schools.map((school) => (
// <div key={school.id} className="card">
// <img src={`/schoolImages/${school.image}`} alt={school.name} />
// <h2>{school.name}</h2>
// <p>{school.address}</p>
// <p>{school.city}</p>
// </div>
// ))}
// </div>
// );
// }