// pages/addSchool.jsx
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/router";

export default function AddSchool() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();

      // Append plain fields
      formData.append("name", data.name || "");
      formData.append("address", data.address || "");
      formData.append("city", data.city || "");
      formData.append("state", data.state || "");
      formData.append("contact", data.contact || "");
      formData.append("email_id", data.email_id || "");

      // File: react-hook-form returns FileList -> take first file
      if (data.image && data.image.length > 0) {
        formData.append("image", data.image[0]);
      }

      const res = await fetch("/api/schools", {
        method: "POST",
        body: formData,
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        console.error("Server error:", json);
        alert("Failed to add school: " + (json.error || json.details || res.statusText));
        setSubmitting(false);
        return;
      }

      // success: redirect to list
      router.push("/showSchools");
    } catch (e) {
      console.error("Unexpected error:", e);
      alert("Unexpected error occurred. Check console.");
      setSubmitting(false);
    }
  };

  return (
    <div className="form-container">
      <h1>Add School</h1>
      <form onSubmit={handleSubmit(onSubmit)} encType="multipart/form-data">
        <input {...register("name", { required: true })} placeholder="School Name" />
        {errors.name && <p className="error">Name is required</p>}

        <input {...register("address", { required: true })} placeholder="Address" />
        {errors.address && <p className="error">Address is required</p>}

        <input {...register("city", { required: true })} placeholder="City" />
        {errors.city && <p className="error">City is required</p>}

        <input {...register("state", { required: true })} placeholder="State" />
        {errors.state && <p className="error">State is required</p>}

        <input type="text" {...register("contact", { required: true })} placeholder="Contact Number" />
        {errors.contact && <p className="error">Contact is required</p>}

        <input type="email" {...register("email_id", { required: true, pattern: /\S+@\S+\.\S+/ })} placeholder="Email" />
        {errors.email_id && <p className="error">Valid Email required</p>}

        <input type="file" {...register("image", { required: true })} accept="image/*" />
        {errors.image && <p className="error">Image is required</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Adding..." : "Add School"}
        </button>
      </form>
    </div>
  );
}
