import React, { useState, useEffect, ChangeEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Edit, Save } from "lucide-react";
import { API } from "../../api";
import axios from "axios";
import { useParams } from "react-router-dom";

interface Pet {
  id?: number | string;
  name?: string;
  breed?: string;
  birthday?: string;
  color?: string;
  favFood?: string;
  favActivity?: string;
  gender?: string;
  spayed?: string;
  weight?: string;
  photo?: string;
}

interface User {
  id?: string | number;
  fullName?: string;
  email?: string;
  phone?: string;
  address?: string;
  pet?: Pet;
}

interface ProfileDetailsProps {
  userId?: string | number;
}

const ProfileDetails: React.FC<ProfileDetailsProps> = ({ userId }) => {
  const [editingSection, setEditingSection] = useState<"user" | "pet" | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState<Partial<User>>({});
  const [petForm, setPetForm] = useState<Partial<Pet>>({});
  const [loading, setLoading] = useState(true);
  // const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);

  const params = useParams();
  const finalUserId = userId || params.id;
  const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

  // Get pet image URL
  const getPetPhoto = () => {
    if (petForm.photo) {
      return petForm.photo.startsWith("http")
        ? petForm.photo
        : `${BASE_URL}/uploads/${petForm.photo}`;
    } else if (user?.pet?.photo) {
      return user.pet.photo.startsWith("http")
        ? user.pet.photo
        : `${BASE_URL}/uploads/${user.pet.photo}`;
    }
    return "/assets/default-pet.png";
  };

  useEffect(() => {
    const fetchUser = async () => {
      if (!finalUserId) return;
      try {
        setLoading(true);
        const res = await axios.get(API.getProfile(finalUserId));
        const data = res.data;
        const userData: User = {
          id: data.user?.id,
          fullName: data.user.profile?.fullName || "",
          email: data.user?.email || "",
          phone: data.user.profile?.phone || "",
          address: data.user.profile?.address || "",
          pet: data.user.pets?.[0] || {},
        };
        setUser(userData);
        setUserForm({
          fullName: userData.fullName,
          email: userData.email,
          phone: userData.phone,
          address: userData.address,
        });
        setPetForm(userData.pet || {});
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [finalUserId]);

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // Handle image upload
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPetForm({ ...petForm, photo: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (section: "user" | "pet") => {
    const dataToUpdate = section === "user" ? userForm : petForm;
    try {
      const res = await axios.put(API.updateProfile(), {
        email: user?.email,
        section,
        data: dataToUpdate,
        petId: section === "pet" ? user?.pet?.id : undefined,
      });
      if (res.status !== 200) throw new Error("Update failed");
      if (section === "user") setUser({ ...user, ...userForm });
      else setUser({ ...user, pet: { ...user?.pet, ...petForm } });
      setEditingSection(null);
      alert("Updated successfully!");
    } catch (err) {
      console.error("Error updating profile:", err);
      alert("Failed to update data.");
    }
  };

  const renderFormField = (
    label: string,
    value: string | undefined,
    onChange: (val: string) => void,
    readOnly: boolean = false
  ) => (
    <div className="mb-3 flex flex-col md:flex-column items-start md:items-center">
      <span className="w-32 font-semibold text-gray-700">{label}:</span>
      <input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        readOnly={readOnly}
        className={`mt-1 md:mt-0 md:ml-4 px-3 py-2 rounded border w-full ${
          readOnly ? "bg-gray-200 cursor-not-allowed" : "bg-white"
        } shadow-sm focus:ring-2 focus:ring-blue-400 focus:outline-none`}
      />
    </div>
  );

  if (loading) return <p className="text-center mt-20 text-white">Loading user data...</p>;
  if (!user) return <p className="text-center mt-20 text-white">No user data found.</p>;

  const panelVariants = {
    enter: { opacity: 0, y: 20 },
    center: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-r from-blue-900 to-blue-700 flex flex-col">
      <header className="p-6 text-white text-3xl font-bold text-center border-b border-blue-400">
        CANAAN PetCare - Profile Details
      </header>

      <main className="flex-1 p-6 space-y-6">
        {/* User Section */}
        <AnimatePresence mode="wait">
          <motion.div
            key="user-section"
            variants={panelVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-xl p-6 w-full hover:shadow-2xl transition-shadow duration-300"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-blue-900">User Information</h2>
              {editingSection === "user" ? (
                <button onClick={() => handleSave("user")} className="text-blue-900 hover:text-blue-600">
                  <Save size={24} />
                </button>
              ) : (
                <button onClick={() => setEditingSection("user")} className="text-blue-900 hover:text-blue-600">
                  <Edit size={24} />
                </button>
              )}
            </div>

            {editingSection === "user" ? (
              <>
                {renderFormField("User ID", String(user.id), () => {}, true)}
                {renderFormField("Name", userForm.fullName, (val) => setUserForm({ ...userForm, fullName: val }))}
                {renderFormField("Email", userForm.email, (val) => setUserForm({ ...userForm, email: val }))}
                {renderFormField("Phone", userForm.phone, (val) => setUserForm({ ...userForm, phone: val }))}
                {renderFormField("Address", userForm.address, (val) => setUserForm({ ...userForm, address: val }))}
              </>
            ) : (
              <div className="space-y-2 text-blue-900">
                <p><strong>User ID:</strong> {user.id}</p>
                <p><strong>Name:</strong> {user.fullName}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Phone:</strong> {user.phone}</p>
                <p><strong>Address:</strong> {user.address}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Pet Section */}
        <AnimatePresence mode="wait">
          <motion.div
            key="pet-section"
            variants={panelVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4 }}
            className="bg-white rounded-lg shadow-xl p-6 w-full flex flex-col items-center hover:shadow-2xl transition-shadow duration-300"
          >
            <div className="flex justify-between w-full items-center mb-6">
              <h2 className="text-2xl font-bold text-blue-900">Pet Information</h2>
              {editingSection === "pet" ? (
                <button onClick={() => handleSave("pet")} className="text-blue-900 hover:text-blue-600">
                  <Save size={24} />
                </button>
              ) : (
                <button onClick={() => setEditingSection("pet")} className="text-blue-900 hover:text-blue-600">
                  <Edit size={24} />
                </button>
              )}
            </div>

            {/* Pet Image */}
            <div className="relative">
              <motion.img
                src={getPetPhoto()}
                alt="Pet"
                className="w-64 h-64 object-cover rounded-xl shadow-lg mb-6 cursor-pointer"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                onClick={() => setShowImageModal(true)}
              />
              {editingSection === "pet" && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer rounded-xl"
                  title="Click to change image"
                />
              )}
            </div>

            {/* Full Image Modal */}
            {showImageModal && (
              <div
                className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
                onClick={() => setShowImageModal(false)}
              >
                <img src={getPetPhoto()} alt="Full Pet" className="max-h-[90vh] max-w-[90vw] rounded-xl" />
              </div>
            )}

            {editingSection === "pet" ? (
              <>
                {Object.entries(petForm).map(([key, value]) =>
                  key !== "id" && key !== "userId" && key !== "photo" ? (
                    <div key={key} className="mb-3 flex flex-col md:flex-row items-start md:items-center w-full">
                      <span className="w-32 font-semibold text-gray-700">
                        {key.charAt(0).toUpperCase() + key.slice(1)}:
                      </span>
                      <input
                        value={key === "birthday" ? formatDate(String(value)) : value || ""}
                        onChange={(e) => setPetForm({ ...petForm, [key]: e.target.value })}
                        className="mt-1 md:mt-0 md:ml-4 px-3 py-2 rounded border w-full bg-white shadow-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                      />
                    </div>
                  ) : null
                )}
              </>
            ) : (
              <div className="space-y-2 text-blue-900 w-full">
                {user.pet &&
                  Object.entries(user.pet).map(([key, value]) =>
                    key !== "id" && key !== "photo" && key !== "userId" ? (
                      <p key={key}>
                        <strong>{key.charAt(0).toUpperCase() + key.slice(1)}:</strong>{" "}
                        {key === "birthday" ? formatDate(value) : value || "N/A"}
                      </p>
                    ) : null
                  )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default ProfileDetails;
