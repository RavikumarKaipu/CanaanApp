import React, { useState, useRef, ChangeEvent, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { API } from "../../../api";
import axios from "axios";

interface User {
  id?: string | number;
  fullName?: string;
  email?: string;
  phone?: string;
  pet?: {
    name?: string;
    breed?: string;
    birthday?: string;
    photo?: string;
    color?: string;
    favFood?: string;
    favActivity?: string;
  };
}

const STEP_LIST = [
  { id: 1, label: "Human profile" },
  { id: 2, label: "Pet basics" },
  { id: 3, label: "Pet details" },
  { id: 4, label: "Confirm" },
];

interface PetProfileFormProps {
  initialStep?: number;
  user?: User;
}

interface FormData {
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  petName: string;
  breed: string;
  birthday: string;
  gender: string;
  spayed: string;
  weight: string;
  photo: File | null;
  color: string;
  favFood: string;
  favActivity: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function PetProfileForm({
  initialStep = 1,
  user: propUser,
}: PetProfileFormProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const user =
    propUser || ((location.state as any)?.user as User | undefined);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [step, setStep] = useState(initialStep);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [existingPhoto, setExistingPhoto] = useState<string | null>(null);

useEffect(() => {
  if (user?.pet?.photo) {
    const photoUrl = `${process.env.REACT_APP_API_URL}/uploads/${user.pet.photo}`;
    setPreview(photoUrl);
    setExistingPhoto(user.pet.photo); // save filename from backend
  }
}, [user]);


  const [form, setForm] = useState<FormData>({
    ownerName: user?.fullName || "",
    ownerEmail: user?.email || "",
    ownerPhone: user?.phone || "",
    petName: user?.pet?.name || "",
    breed: user?.pet?.breed || "",
    birthday: user?.pet?.birthday || "",
    gender: "Female",
    spayed: "Yes",
    weight: "0-25 lbs",
    photo: null,
    color: user?.pet?.color || "",
    favFood: user?.pet?.favFood || "",
    favActivity: user?.pet?.favActivity || "",
  });
  



  const update = (key: keyof FormData, value: string | File) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    update("photo", file);
    setPreview(URL.createObjectURL(file));
  };

  const validateStep = (currentStep = step) => {
    const newErrors: FormErrors = {};

    if (currentStep === 1) {
      if (!form.ownerName) newErrors.ownerName = "Name is required";
      if (!form.ownerEmail) newErrors.ownerEmail = "Email is required";
      if (!form.ownerPhone) newErrors.ownerPhone = "Phone is required";
    } else if (currentStep === 2) {
      if (!form.petName) newErrors.petName = "Pet name is required";
      if (!form.photo && !preview) newErrors.photo = "Photo is required";
      if (!form.breed) newErrors.breed = "Breed is required";
      if (!form.birthday) newErrors.birthday = "Birthday is required";
    } else if (currentStep === 3) {
      if (!form.color) newErrors.color = "Color is required";
      if (!form.favFood) newErrors.favFood = "Favorite food is required";
      if (!form.favActivity) newErrors.favActivity =
        "Favorite activity is required";
      if (!form.gender) newErrors.gender = "Gender is required";
      if (!form.spayed) newErrors.spayed = "Spayed/Neutered status is required";
      if (!form.weight) newErrors.weight = "Weight is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < 4) setStep(step + 1);
    else handleSave();
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSave = async () => {
    for (let i = 1; i <= 3; i++) {
      if (!validateStep(i)) {
        setStep(i);
        return;
      }
    }

 const formData = new FormData();
  formData.append("userId", user?.id?.toString() || "");
  formData.append("fullName", form.ownerName);
  formData.append("email", form.ownerEmail);
  formData.append("phone", form.ownerPhone);
  formData.append("address", "Hyderabad");
  formData.append("petName", form.petName);
  formData.append("breed", form.breed);
  formData.append("birthday", form.birthday);
  formData.append("gender", form.gender);
  formData.append("spayed", form.spayed);
  formData.append("weight", form.weight);
  formData.append("color", form.color);
  formData.append("favFood", form.favFood);
  formData.append("favActivity", form.favActivity);

  console.log("form.photo",form.photo)
if (form.photo) {
  formData.append("photo", form.photo); // File object
} else if (existingPhoto) {
  // Send existing backend photo filename
  formData.append("photo", existingPhoto);
}

    try {
       const res = await axios.post(API.saveProfile(), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

      if (res.status === 200 || res.status === 201) {
        const savedUser = res.data.user;
        const userId = savedUser.id || savedUser._id;
        if (savedUser.pets?.[0]?.photo) {
    setPreview(`${process.env.REACT_APP_API_URL}/uploads/${savedUser.pets[0].photo}`);
  }
        alert(`Profile saved successfully! User ID: ${userId}`);
        navigate("/login");
      } else {
        console.log("Error: " + (res.data?.error || "Unknown error"));
      }
    } catch (error: any) {
      console.log(
        "Network error: " + (error.response?.data?.error || error.message)
      );
    }
  };

  const panelVariants = {
    enter: { opacity: 0, x: 18 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -18 },
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* LEFT SIDEBAR */}
      <aside className="w-56 bg-black text-white flex flex-col justify-between p-5">
        <div className="space-y-4">
          <div className="text-center">
            <img
              src="/assets/logo.webp"
              className="rounded-full w-20 mx-auto mb-2"
              alt="logo"
            />
            <div className="text-lg font-bold">CANAAN PetCare</div>
          </div>
          <div className="relative">
            <div className="absolute left-2 transform -translate-x-1/2 h-full w-[2px] bg-gray-600" />
            <ol className="relative space-y-6">
              {STEP_LIST.map((s) => (
                <li
                  key={s.id}
                  className={`flex items-center space-x-2 cursor-pointer ${
                    step === s.id
                      ? "font-bold text-blue-500"
                      : "text-gray-400"
                  }`}
                  onClick={() => setStep(s.id)}
                >
                  <span
                    className={`h-4 w-4 rounded-full ${
                      step === s.id ? "bg-white" : "bg-gray-600"
                    }`}
                  />
                  <span>{s.label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <section
        className="flex-1 p-6 relative"
        style={{ background: "lightblue" }}
      >
        <div className="space-y-6">
          <header>
            <div className="text-gray-400 mb-1">
              Step {step} of {STEP_LIST.length}
            </div>
            <h2 className="text-xl font-bold text-white">
              {step === 1 && "Tell us about yourself"}
              {step === 2 &&
                "Yay, we love dogs! Give us the basics about your pup."}
              {step === 3 && "A few more details about your pup"}
              {step === 4 && "Confirm your profile"}
            </h2>
          </header>

          <main>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                variants={panelVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24 }}
                className="space-y-4"
              >
                {/* Step 1 */}
                {step === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {["ownerName", "ownerEmail", "ownerPhone"].map((key) => (
                      <label key={key} className="flex flex-col">
                        <span className="font-semibold text-white">
                          {key === "ownerName"
                            ? "Your Name"
                            : key === "ownerEmail"
                            ? "Email"
                            : "Phone"}
                        </span>
                        <input
                          type={
                            key === "ownerEmail"
                              ? "email"
                              : key === "ownerPhone"
                              ? "tel"
                              : "text"
                          }
                          className="border px-2 py-1 rounded"
                          value={(form as any)[key]}
                          onChange={(e) =>
                            update(key as keyof FormData, e.target.value)
                          }
                        />
                        {errors[key] && (
                          <span className="text-orange-500 text-sm">
                            {errors[key]}
                          </span>
                        )}
                      </label>
                    ))}
                  </div>
                )}

                {/* Step 2 */}
                {step === 2 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col">
                      <span className="font-semibold text-white">Pet Name</span>
                      <input
                        type="text"
                        className="border px-2 py-1 rounded"
                        value={form.petName}
                        onChange={(e) => update("petName", e.target.value)}
                      />
                      {errors.petName && (
                        <span className="text-orange-500">
                          {errors.petName}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col">
                      <span className="font-semibold text-white">Breed</span>
                      <input
                        type="text"
                        className="border px-2 py-1 rounded"
                        value={form.breed}
                        onChange={(e) => update("breed", e.target.value)}
                      />
                      {errors.breed && (
                        <span className="text-orange-500">
                          {errors.breed}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col">
                      <span className="font-semibold text-white">
                        Birthday
                      </span>
                      <input
                        type="date"
                        className="border px-2 py-1 rounded"
                        value={form.birthday}
                        onChange={(e) => update("birthday", e.target.value)}
                      />
                      {errors.birthday && (
                        <span className="text-orange-500">
                          {errors.birthday}
                        </span>
                      )}
                    </label>

                    <label className="flex flex-col">
                      <span className="font-semibold text-white">
                        Upload Photo
                      </span>
                      <input
                        type="file"
                        ref={fileRef}
                        className="border px-2 py-1 rounded"
                        onChange={handleFileChange}
                      />
                      {errors.photo && (
                        <span className="text-orange-500">{errors.photo}</span>
                      )}
                      {preview && (
                        <img
                          src={preview}
                          alt="Pet Preview"
                          className="w-28 h-28 object-cover rounded mt-2"
                        />
                      )}
                    </label>
                  </div>
                )}

                {/* Step 3 */}
                {step === 3 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Existing inputs */}
                    {["color", "favFood", "favActivity"].map((key) => (
                      <label key={key} className="flex flex-col">
                        <span className="font-semibold text-white">
                          {key === "color"
                            ? "Color"
                            : key === "favFood"
                            ? "Favorite Food"
                            : "Favorite Activity"}
                        </span>
                        <input
                          className="border px-2 py-1 rounded"
                          value={(form as any)[key]}
                          onChange={(e) =>
                            update(key as keyof FormData, e.target.value)
                          }
                        />
                        {errors[key] && (
                          <span className="text-orange-500">
                            {errors[key]}
                          </span>
                        )}
                      </label>
                    ))}

                    {/* Custom new fields */}
                    <label className="flex flex-col">
                      <span className="font-semibold text-white">Gender</span>
                      <select
                        className="border px-2 py-1 rounded"
                        value={form.gender}
                        onChange={(e) => update("gender", e.target.value)}
                      >
                        <option value="">Select Gender</option>
                        <option value="Female">Female</option>
                        <option value="Male">Male</option>
                      </select>
                      {errors.gender && (
                        <span className="text-orange-500">{errors.gender}</span>
                      )}
                    </label>

                    <label className="flex flex-col">
                      <span className="font-semibold text-white">
                        Spayed / Neutered
                      </span>
                      <select
                        className="border px-2 py-1 rounded"
                        value={form.spayed}
                        onChange={(e) => update("spayed", e.target.value)}
                      >
                        <option value="">Select</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                      {errors.spayed && (
                        <span className="text-orange-500">{errors.spayed}</span>
                      )}
                    </label>

                    <label className="flex flex-col">
                      <span className="font-semibold text-white">Weight</span>
                      <select
                        className="border px-2 py-1 rounded"
                        value={form.weight}
                        onChange={(e) => update("weight", e.target.value)}
                      >
                        <option value="">Select Weight</option>
                        <option value="0-25 lbs">0-25 lbs</option>
                        <option value="26-50 lbs">26-50 lbs</option>
                        <option value="51-75 lbs">51-75 lbs</option>
                        <option value="76+ lbs">76+ lbs</option>
                      </select>
                      {errors.weight && (
                        <span className="text-orange-500">{errors.weight}</span>
                      )}
                    </label>
                  </div>
                )}

                {/* Step 4 */}
                {step === 4 && (
                  <div className="space-y-4 text-black">
                    <h3 className="text-lg font-bold ">Review your profile</h3>
                    <div className="space-y-2">
                      {preview && (
                        <img
                          src={preview}
                          alt="Pet"
                          className="w-28 h-28 object-cover rounded"
                        />
                      )}
                      <p>
                        <strong className="text-blue-800">Name:</strong> {form.ownerName}
                      </p>
                      <p>
                        <strong className="text-blue-800">Email:</strong> {form.ownerEmail}
                      </p>
                      <p>
                        <strong className="text-blue-800">Phone:</strong> {form.ownerPhone}
                      </p>
                      <p>
                        <strong className="text-blue-800">Pet Name:</strong> {form.petName}
                      </p>
                      <p>
                        <strong className="text-blue-800">Breed:</strong> {form.breed}
                      </p>
                      <p>
                        <strong className="text-blue-800">Birthday:</strong> {form.birthday}
                      </p>
                      <p>
                        <strong className="text-blue-800">Color:</strong> {form.color}
                      </p>
                      <p>
                        <strong className="text-blue-800">Favorite Food:</strong> {form.favFood}
                      </p>
                      <p>
                        <strong className="text-blue-800">Favorite Activity:</strong> {form.favActivity}
                      </p>
                      <p>
                        <strong className="text-blue-800">Gender:</strong> {form.gender}
                      </p>
                      <p>
                        <strong className="text-blue-800">Spayed/Neutered:</strong> {form.spayed}
                      </p>
                      <p>
                        <strong className="text-blue-800">Weight:</strong> {form.weight}
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="flex justify-between mt-4">
            <button
              className="bg-gray-300 px-4 py-2 rounded disabled:opacity-50"
              onClick={handleBack}
              disabled={step === 1}
            >
              Back
            </button>
            <button
              className="bg-orange-500 text-white px-4 py-2 rounded"
              onClick={handleNext}
            >
              {step < 4 ? "Next" : "Save"}
            </button>
          </footer>
        </div>
      </section>
    </div>
  );
}
