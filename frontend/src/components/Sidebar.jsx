import { useEffect, useState } from "react";
import { Users, UserPlus } from "lucide-react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";

const Sidebar = () => {
  const {
    getUsers,
    users,
    selectedUser,
    setSelectedUser,
    isUsersLoading,
    addContact,
    isAddingContact,
  } = useChatStore();

  const { onlineUsers } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [contactEmail, setContactEmail] = useState("");

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const handleAddButtonClick = () => {
    const isDesktop = typeof window !== "undefined" ? window.innerWidth >= 1024 : true;
    if (isDesktop) {
      setShowAddForm((prev) => !prev);
      return;
    }

    const email = window.prompt("Enter the email of the contact you want to add");
    if (!email) return;
    void addContact(email.trim());
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    const trimmedEmail = contactEmail.trim();
    if (!trimmedEmail) return;
    const success = await addContact(trimmedEmail);
    if (success) {
      setContactEmail("");
      setShowAddForm(false);
    }
  };

  const filteredUsers = showOnlineOnly
    ? users.filter((user) => onlineUsers.includes(user._id))
    : users;
  const hasContacts = users.length > 0;
  const hasFilteredUsers = filteredUsers.length > 0;

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside className="h-full w-20 lg:w-72 border-r border-base-300 flex flex-col transition-all duration-200">
      <div className="border-b border-base-300 w-full p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="size-6" />
            <span className="font-medium hidden lg:block">Contacts</span>
          </div>
          <button
            type="button"
            onClick={handleAddButtonClick}
            className="btn btn-ghost btn-xs lg:btn-sm gap-1"
            aria-label="Add contact"
          >
            <UserPlus className="size-4" />
            <span className="hidden lg:inline">Add Contact</span>
          </button>
        </div>
        <div className="hidden lg:flex items-center gap-2">
          <label className="cursor-pointer flex items-center gap-2">
            <input
              type="checkbox"
              checked={showOnlineOnly}
              onChange={(e) => setShowOnlineOnly(e.target.checked)}
              className="checkbox checkbox-sm"
            />
            <span className="text-sm">Show online only</span>
          </label>
          <span className="text-xs text-zinc-500">({onlineUsers.length} online)</span>
        </div>
        {showAddForm && (
          <form onSubmit={handleAddContact} className="hidden lg:flex flex-col gap-2">
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Enter email to add"
              className="input input-sm input-bordered w-full"
              required
            />
            <button className="btn btn-sm btn-primary" type="submit" disabled={isAddingContact}>
              {isAddingContact ? "Adding..." : "Save Contact"}
            </button>
          </form>
        )}
      </div>

      <div className="overflow-y-auto w-full py-3 flex-1">
        {hasFilteredUsers &&
          filteredUsers.map((user) => (
            <button
              key={user._id}
              onClick={() => setSelectedUser(user)}
              className={`
                w-full p-3 flex items-center gap-3
                hover:bg-base-300 transition-colors
                ${selectedUser?._id === user._id ? "bg-base-300 ring-1 ring-base-300" : ""}
              `}
            >
              <div className="relative mx-auto lg:mx-0">
                <img
                  src={user.profilePic || "/avatar.png"}
                  alt={user.fullName}
                  className="size-12 object-cover rounded-full"
                />
                {onlineUsers.includes(user._id) && (
                  <span
                    className="absolute bottom-0 right-0 size-3 bg-green-500 
                    rounded-full ring-2 ring-zinc-900"
                  />
                )}
              </div>

              <div className="hidden lg:block text-left min-w-0">
                <div className="font-medium truncate">{user.fullName}</div>
                <div className="text-sm text-zinc-400">
                  {onlineUsers.includes(user._id) ? "Online" : "Offline"}
                </div>
              </div>
            </button>
          ))}

        {!hasFilteredUsers && hasContacts && (
          <div className="text-center text-zinc-500 py-4">No contacts online</div>
        )}

        {!hasContacts && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 gap-3">
            <div className="text-lg font-semibold">Add Contacts</div>
            <p className="text-sm text-zinc-500">
              Contacts stay private until you add each other.
            </p>
            <button
              type="button"
              onClick={handleAddButtonClick}
              className="btn btn-primary btn-sm w-full lg:w-auto"
            >
              Add Contact
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
