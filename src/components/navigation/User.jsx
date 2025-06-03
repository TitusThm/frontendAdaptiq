import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";

export default function User({ user }) {
  return (
    <div className="flex items-center gap-2">
      <div>
        <span className="text-lg ">{user.firstName}</span>
      </div>
      <Avatar className="w-10 h-10">
        <AvatarImage src={user.profilePicture?.filepath} />
        <AvatarFallback>
          {user.firstName.charAt(0)}
          {user.lastName.charAt(0)}
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

h5XRhtEpZj

saGA6bubX4

parxed-kotQid-totwi4