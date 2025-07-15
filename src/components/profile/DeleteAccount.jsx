import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export default function DeleteAccount({ onDeleteClick }) {
  return (
    <Card className="shadow-lg border-0 border-red-100">
      <CardContent className="p-6">
        <div className="text-center mb-4">
          <Trash2 className="w-8 h-8 text-red-500 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-800">Danger Zone</h3>
          <p className="text-sm text-gray-600">
            Permanently delete your account
          </p>
        </div>
        <Button
          variant="destructive"
          className="w-full bg-red-500 hover:bg-red-600"
          onClick={onDeleteClick}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Account
        </Button>
      </CardContent>
    </Card>
  );
}
