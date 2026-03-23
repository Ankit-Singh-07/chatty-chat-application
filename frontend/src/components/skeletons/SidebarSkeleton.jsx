import { Users } from "lucide-react";

const SidebarSkeleton = () => {
  const skeletonContacts = Array(8).fill(null);

  return (
    <div className="p-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold mb-4">
        <Users className="w-5 h-5" /> Contacts
      </h2>
      <ul className="space-y-3">
        {skeletonContacts.map((_, idx) => (
          <li
            key={idx}
            className="flex items-center space-x-3 animate-pulse"
          >
            <div className="w-10 h-10 rounded-full bg-gray-300" />
            <div className="flex-1">
              <div className="h-4 bg-gray-300 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SidebarSkeleton;
