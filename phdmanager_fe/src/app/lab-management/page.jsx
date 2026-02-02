"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/supabase/superBaseClient";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function LabManagementPage() {
  const [equipment, setEquipment] = useState([]);
  const [servers, setServers] = useState([]);
  const [labMembers, setLabMembers] = useState([]);
  const [userLabId, setUserLabId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Equipment form state
  const [equipmentDialog, setEquipmentDialog] = useState(false);
  const [equipmentForm, setEquipmentForm] = useState({
    id: null,
    name: "",
    description: "",
    equipment_type: "",
  });

  // Server form state
  const [serverDialog, setServerDialog] = useState(false);
  const [serverForm, setServerForm] = useState({
    id: null,
    name: "",
    description: "",
    server_type: "",
  });

  useEffect(() => {
    loadUserLab();
  }, []);

  useEffect(() => {
    if (userLabId) {
      loadEquipment();
      loadServers();
      loadLabMembers();
    }
  }, [userLabId]);

  const loadUserLab = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      console.log("Current user:", user?.id, user?.email);
      if (!user) return;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("lab_id, role")
        .eq("id", user.id)
        .single();

      console.log("User profile:", profile, "Error:", profileError);

      if (profile?.role !== "supervisor") {
        toast.error("Access denied. Only supervisors can access this page.");
        window.location.href = "/dashboard";
        return;
      }

      if (profile?.lab_id) {
        console.log("Setting userLabId to:", profile.lab_id);
        setUserLabId(profile.lab_id);
      } else {
        toast.error("You are not assigned to any lab.");
      }
      setLoading(false);
    } catch (error) {
      console.error("Error loading user lab:", error);
      setLoading(false);
    }
  };

  const loadEquipment = async () => {
    try {
      const { data, error } = await supabase
        .from("lab_equipment")
        .select("*")
        .eq("lab_id", userLabId)
        .order("name");

      if (error) throw error;
      setEquipment(data || []);
    } catch (error) {
      console.error("Error loading equipment:", error);
      toast.error("Failed to load equipment");
    }
  };

  const loadServers = async () => {
    try {
      const { data, error } = await supabase
        .from("lab_servers")
        .select("*")
        .eq("lab_id", userLabId)
        .order("name");

      if (error) throw error;
      setServers(data || []);
    } catch (error) {
      console.error("Error loading servers:", error);
      toast.error("Failed to load servers");
    }
  };

  const loadLabMembers = async () => {
    try {
      console.log("Loading lab members for lab_id:", userLabId);
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("lab_id", userLabId)
        .order("full_name");

      console.log("Lab members result:", { data, error });
      if (error) throw error;
      setLabMembers(data || []);
    } catch (error) {
      console.error("Error loading lab members:", error);
    }
  };

  // Equipment handlers
  const handleSaveEquipment = async () => {
    try {
      if (equipmentForm.id) {
        // Update existing
        const { data, error } = await supabase
          .from("lab_equipment")
          .update({
            name: equipmentForm.name,
            description: equipmentForm.description,
            equipment_type: equipmentForm.equipment_type,
          })
          .eq("id", equipmentForm.id)
          .select();

        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("Update failed - no rows affected. Check RLS policies.");
        }
        toast.success("Equipment updated successfully");
      } else {
        // Create new
        const { data, error } = await supabase
          .from("lab_equipment")
          .insert([
            {
              name: equipmentForm.name,
              description: equipmentForm.description,
              equipment_type: equipmentForm.equipment_type,
              lab_id: userLabId,
            },
          ])
          .select();

        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("Insert failed - no rows returned. Check RLS policies.");
        }
        toast.success("Equipment added successfully");
      }

      setEquipmentDialog(false);
      setEquipmentForm({ id: null, name: "", description: "", equipment_type: "" });
      loadEquipment();
    } catch (error) {
      console.error("Error saving equipment:", error?.message || error?.code || JSON.stringify(error));
      toast.error(error?.message || "Failed to save equipment");
    }
  };

  const handleDeleteEquipment = async (id) => {
    if (!confirm("Are you sure you want to delete this equipment?")) return;

    try {
      const { error } = await supabase
        .from("lab_equipment")
        .delete()
        .eq("id", id);

      if (error) throw error;
      toast.success("Equipment deleted successfully");
      loadEquipment();
    } catch (error) {
      console.error("Error deleting equipment:", error);
      toast.error("Failed to delete equipment");
    }
  };

  // Server handlers
  const handleSaveServer = async () => {
    try {
      if (serverForm.id) {
        // Update existing
        const { data, error } = await supabase
          .from("lab_servers")
          .update({
            name: serverForm.name,
            description: serverForm.description,
          })
          .eq("id", serverForm.id)
          .select();

        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("Server not found or you don't have permission to update it");
        }
        toast.success("Server updated successfully");
      } else {
        // Create new
        const { data, error } = await supabase
          .from("lab_servers")
          .insert([
            {
              name: serverForm.name,
              description: serverForm.description,
              lab_id: userLabId,
            },
          ])
          .select();

        if (error) throw error;
        if (!data || data.length === 0) {
          throw new Error("Failed to create server. Check RLS policies for lab_servers table.");
        }
        toast.success("Server added successfully");
      }

      setServerDialog(false);
      setServerForm({ id: null, name: "", description: "" });
      loadServers();
    } catch (error) {
      console.error("Error saving server:", error);
      toast.error(error.message || "Failed to save server");
    }
  };

  const handleDeleteServer = async (id) => {
    if (!confirm("Are you sure you want to delete this server?")) return;

    try {
      const { data, error } = await supabase
        .from("lab_servers")
        .delete()
        .eq("id", id)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("Server not found or you don't have permission to delete it");
      }
      toast.success("Server deleted successfully");
      loadServers();
    } catch (error) {
      console.error("Error deleting server:", error);
      toast.error(error.message || "Failed to delete server");
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Lab Management</h1>
        <p className="text-muted-foreground">
          Manage your lab's equipment, servers, and members
        </p>
      </div>

      <Tabs defaultValue="equipment" className="space-y-4">
        <TabsList>
          <TabsTrigger value="equipment">Equipment</TabsTrigger>
          <TabsTrigger value="servers">Servers</TabsTrigger>
          <TabsTrigger value="members">Lab Members</TabsTrigger>
        </TabsList>

        {/* Equipment Tab */}
        <TabsContent value="equipment" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Lab Equipment</CardTitle>
                  <CardDescription>Manage equipment available in your lab</CardDescription>
                </div>
                <Dialog open={equipmentDialog} onOpenChange={setEquipmentDialog}>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() => setEquipmentForm({ id: null, name: "", description: "", equipment_type: "" })}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Equipment
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {equipmentForm.id ? "Edit Equipment" : "Add New Equipment"}
                      </DialogTitle>
                      <DialogDescription>
                        Enter the details for the equipment
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="equipment-name">Name</Label>
                        <Input
                          id="equipment-name"
                          value={equipmentForm.name}
                          onChange={(e) =>
                            setEquipmentForm({ ...equipmentForm, name: e.target.value })
                          }
                          placeholder="e.g., Microscope"
                        />
                      </div>
                      <div>
                        <Label htmlFor="equipment-type">Type</Label>
                        <Input
                          id="equipment-type"
                          value={equipmentForm.equipment_type}
                          onChange={(e) =>
                            setEquipmentForm({ ...equipmentForm, equipment_type: e.target.value })
                          }
                          placeholder="e.g., Imaging, Computing, Lab Instrument"
                        />
                      </div>
                      <div>
                        <Label htmlFor="equipment-description">Description</Label>
                        <Textarea
                          id="equipment-description"
                          value={equipmentForm.description}
                          onChange={(e) =>
                            setEquipmentForm({ ...equipmentForm, description: e.target.value })
                          }
                          placeholder="Equipment specifications and details"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setEquipmentDialog(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleSaveEquipment}>Save</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {equipment.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No equipment added yet. Click "Add Equipment" to get started.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {equipment.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>{item.equipment_type}</TableCell>
                        <TableCell>{item.description}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setEquipmentForm(item);
                              setEquipmentDialog(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteEquipment(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Servers Tab */}
        <TabsContent value="servers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Lab Servers</CardTitle>
                  <CardDescription>Manage servers available in your lab</CardDescription>
                </div>
                <Dialog open={serverDialog} onOpenChange={setServerDialog}>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() => setServerForm({ id: null, name: "", description: "" })}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Server
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {serverForm.id ? "Edit Server" : "Add New Server"}
                      </DialogTitle>
                      <DialogDescription>
                        Enter the details for the server
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="server-name">Name</Label>
                        <Input
                          id="server-name"
                          value={serverForm.name}
                          onChange={(e) =>
                            setServerForm({ ...serverForm, name: e.target.value })
                          }
                          placeholder="e.g., GPU Server 1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="server-description">Description</Label>
                        <Textarea
                          id="server-description"
                          value={serverForm.description}
                          onChange={(e) =>
                            setServerForm({ ...serverForm, description: e.target.value })
                          }
                          placeholder="Server specifications and details"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setServerDialog(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleSaveServer}>Save</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {servers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No servers added yet. Click "Add Server" to get started.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {servers.map((server) => (
                      <TableRow key={server.id}>
                        <TableCell className="font-medium">{server.name}</TableCell>
                        <TableCell>{server.description}</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setServerForm(server);
                              setServerDialog(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteServer(server.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lab Members Tab */}
        <TabsContent value="members" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Lab Members</CardTitle>
              <CardDescription>
                View all members in your lab ({labMembers.length})
              </CardDescription>
            </CardHeader>
            <CardContent>
              {labMembers.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No lab members found.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {labMembers.map((member) => (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.full_name}</TableCell>
                        <TableCell>{member.email}</TableCell>
                        <TableCell className="capitalize">{member.role}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
