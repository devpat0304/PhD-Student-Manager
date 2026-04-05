"use client";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/supabase/superBaseClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDropzone } from "react-dropzone";
import { IconCloudUpload } from "@tabler/icons-react";
import { FileText, Eye, Pencil, Trash2, MoreVertical, Download } from "lucide-react";
import { addPaper, getPapers, deletePaper, updatePaper } from "@/backend/repositories/docRepository.js";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner"


export default function Page() {
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [files, setFiles] = useState([]);
  const [uploadedPDFs, setUploadedPDFs] = useState([]);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [viewingPDF, setViewingPDF] = useState(null);
  const [editingPaper, setEditingPaper] = useState(null);
  // const [totalPapers, setTotalPapers] = useState(0);
  // const [acceptedPapers, setAcceptedPapers] = useState(0);
  // const [underReviewPapers, setUnderReviewPapers] = useState(0);
  const totalPapers = papers.length;

  const acceptedPapers = papers.filter(
    p => p.status === "accepted"
  ).length;

  const underReviewPapers = papers.filter(
    p => p.status === "under-review" || p.status === "submitted"
  ).length;
  const [newPaper, setNewPaper] = useState({
    title: "",
    conference: "",
    submissiondate: "",
    deadline: "",
    status: "",
    authors: "",
    abstract: ""
  });

  const loadPapers = async () => {
    setLoading(true);
    const { success, data, error } = await getPapers();
    if (success) {
      setPapers(data || []);
    } else {
      console.error("Error loading papers:", error);
    }

    setLoading(false);
  };

  const fetchUploadedPDFs = async (userId) => {
    if (!userId) return;
    try {
      const { data, error } = await supabase.storage
        .from("Papers")
        .list(userId, {
          limit: 100,
          offset: 0,
          sortBy: { column: "created_at", order: "desc" }
        });

      if (error) {
        console.error("Error fetching PDFs:", error);
        return;
      }

      const pdfFiles = data?.filter(file => file.name?.toLowerCase().endsWith(".pdf")) || [];
      setUploadedPDFs(pdfFiles);
    } catch (err) {
      console.error("Exception fetching PDFs:", err);
    }
  };


  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      if (data.session) {
        await Promise.all([
        fetchUploadedPDFs(data.session.user.id),
        loadPapers()
        ]);
      }
    };
    getSession();
  }, []);


  const onDrop = useCallback((acceptedFiles) => {
    setFiles(acceptedFiles.slice(0, 1));
  }, []);

  const removeFile = (filename) => {
    setFiles(prev => prev.filter(file => file.name !== filename));
  };

  
  const viewPDF = async (fileName) => {
    if (!session) return;

    const filePath = `${session.user.id}/${fileName}`;
    const { data, error } = await supabase.storage
      .from("Papers")
      .createSignedUrl(filePath, 3600);

    if (error) {
      console.error("Error getting signed URL:", error);
      return;
    }

    setPdfUrl(data.signedUrl);
    setViewingPDF(fileName);
  };

  const closePDFViewer = () => {
    setViewingPDF(null);
    setPdfUrl(null);
  };

  const deletePDF = async (fileName) => {
    if (!session) return;

    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) return;

    const filePath = `${session.user.id}/${fileName}`;
    const { error } = await supabase.storage
      .from("Papers")
      .remove([filePath]);

    if (error) {
      console.error("Error deleting PDF:", error);
      alert("Failed to delete file");
      return;
    }

    await fetchUploadedPDFs(session.user.id);
  };

  const downloadPDF = async (fileName) => {
    if (!session) return;

    const filePath = `${session.user.id}/${fileName}`;
    const { data, error } = await supabase.storage
      .from("Papers")
      .download(filePath);

    if (error) {
      console.error("Error downloading PDF:", error);
      alert("Failed to download file");
      return;
    }

    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop,maxFiles: 1 });

  const handleSubmitPaper = async (e) => {
    e.preventDefault();

    if (!session) {
      alert("Please login first");
      return;
    }

    if (files.length === 0) {
      alert("Please upload a PDF");
      return;
    }

    const file = files[0];
    const filePath = `${session.user.id}/${file.name}`;
    //Upload file first
    const { error: uploadError } = await supabase.storage
      .from("Papers")
      .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false
    });
    if (uploadError) {
      if (uploadError.message?.includes("already exists")) {
        alert(`File "${file.name}" already exists`);
      } else {
        alert(`Upload failed: ${uploadError.message}`);
      }
      return;
    }
    const paper = {
      ...newPaper,
      submissiondate: new Date().toISOString(),
      file_name: file.name
    };
    const { success, error } = await addPaper(paper);
    if (!success) {
      alert(error?.message || "Failed to add paper");
      return;
    } 
    //cleanup
    setFiles([]);
    setNewPaper({
      title: "",
      conference: "",
      submissiondate: "",
      deadline: "",
      status: "",
      authors: "",
      abstract: ""
    });
    await loadPapers();
    await fetchUploadedPDFs(session.user.id)
  };

  const getStatusBadge = (status) => {
    const colors = {
      draft: "bg-gray-100 text-gray-800",
      submitted: "bg-blue-100 text-blue-800",
      "under-review": "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      "revision-required": "bg-orange-100 text-orange-800"
    };
    return <Badge className={colors[status] || "bg-gray-100 text-gray-800"}>{status?.toUpperCase().replace('-', ' ') || 'N/A'}</Badge>;
  };

  const handleEditPaper = (paper) => {
    setEditingPaper({
      ...paper,
      deadline: paper.deadline || ''
    });
  };

  const handleDeletePaper = async (paperId) => {
    if (!confirm('Are you sure you want to delete this paper?')) return;

    // 1. Get filename
    const { data } = await supabase
      .from("papers")
      .select("file_name")
      .eq("id", paperId)
      .single();

    // 2. Delete file from storage
    if (data?.file_name && session) {
      const filePath = `${session.user.id}/${data.file_name}`;
      await supabase.storage.from("Papers").remove([filePath]);
    }
    //3. Delete DB row
    const result = await deletePaper(paperId);
    if (result.success) {
      await loadPapers();
      await fetchUploadedPDFs(session.user.id);
    } else {
      alert('Failed to delete paper: ' + (result.error?.message || 'Unknown error'));
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();

    const result = await updatePaper(editingPaper.id, {
      title: editingPaper.title,
      conference: editingPaper.conference,
      deadline: editingPaper.deadline,
      status: editingPaper.status,
      authors: editingPaper.authors,
      abstract: editingPaper.abstract
    });

    if (result.success) {
      setEditingPaper(null);
      await loadPapers();
    } else {
      alert('Failed to update paper: ' + (result.error?.message || 'Unknown error'));
    }
  };


  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Research Papers</h1>
          <p className="text-muted-foreground">Manage your conference submissions and research publications</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        { loading && (!totalPapers || !acceptedPapers || !underReviewPapers) ? (
          <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Papers</CardTitle>
                <Skeleton className="h-[32px] w-[20px]" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">All submissions tracked</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accepted</CardTitle>
                <Skeleton className="h-[32px] w-[20px]" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Successfully published</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Under Review</CardTitle>
                <Skeleton className="h-[32px] w-[20px]" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Awaiting decisions</p>
            </CardContent>
          </Card>
        </>
        ) : (
        <>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Papers</CardTitle>
            <span className="text-2xl font-bold">{totalPapers}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">All submissions tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Accepted</CardTitle>
            <span className="text-2xl font-bold text-green-600">{acceptedPapers}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Successfully published</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Under Review</CardTitle>
            <span className="text-2xl font-bold text-blue-600">{underReviewPapers}</span>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">Awaiting decisions</p>
          </CardContent>
        </Card>
      </>
    )}
      </div>

      <Tabs defaultValue="papers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="papers">My Papers</TabsTrigger>
          <TabsTrigger value="pdfs">Uploaded PDFs</TabsTrigger>
          <TabsTrigger value="submit">Submit New</TabsTrigger>
          <TabsTrigger value="conferences">Conferences</TabsTrigger>
        </TabsList>

        <TabsContent value="papers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Paper Submissions</CardTitle>
              <CardDescription>Track all your research paper submissions and their status</CardDescription>
            </CardHeader>
            <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <span className="text-lg">Loading Papers...</span>
                <Spinner className="size-8" />
              </div>
              ) : papers.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No papers submitted yet</p>
                  <p className="text-sm text-muted-foreground">Add your first paper submission to start tracking your research progress</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Conference</TableHead>
                      <TableHead>Deadline</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Authors</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {papers.map((paper) => (
                      <TableRow key={paper.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{paper.title}</div>
                            <div className="text-sm text-muted-foreground line-clamp-2">{paper.abstract}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{paper.conference}</TableCell>
                        <TableCell>{paper.deadline ? new Date(paper.deadline).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : ''}</TableCell>
                        <TableCell>{getStatusBadge(paper.status)}</TableCell>
                        <TableCell className="text-sm">{paper.authors}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setSelectedPaper(paper)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditPaper(paper)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => handleDeletePaper(paper.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )
            }
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pdfs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Uploaded Paper PDFs</CardTitle>
              <CardDescription>View and manage your uploaded paper documents</CardDescription>
            </CardHeader>
            <CardContent>
              {uploadedPDFs.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground mb-2">No PDFs uploaded yet</p>
                  <p className="text-sm text-muted-foreground">Upload PDFs in the Submit New tab</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {uploadedPDFs.map((file) => (
                    <Card key={file.name} className="hover:shadow-lg transition-shadow relative">
                      <CardContent className="p-4">
                        <div className="absolute top-2 right-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => viewPDF(file.name)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => downloadPDF(file.name)}>
                                <Download className="h-4 w-4 mr-2" />
                                Download
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => deletePDF(file.name)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <div className="flex items-start gap-3 pr-8">
                          <FileText className="h-8 w-8 text-red-500 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(file.created_at).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
                            </p>
                            {file.metadata?.size && (
                              <p className="text-xs text-muted-foreground">
                                {(file.metadata.size / 1024).toFixed(1)} KB
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="submit" className="space-y-4 flex flex-row gap-4">
          <Card className="w-1/2">
            <CardHeader>
              <CardTitle>Submit New Paper</CardTitle>
              <CardDescription>Add a new research paper submission to track its progress</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitPaper} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Paper Title</Label>
                    <Input
                      id="title"
                      value={newPaper.title}
                      onChange={(e) => setNewPaper({...newPaper, title: e.target.value})}
                      placeholder="e.g., Deep Learning Approaches for Computer Vision"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="conference">Conference</Label>
                    <Select
                      value={newPaper.conference}
                      onValueChange={(value) => setNewPaper({...newPaper, conference: value})}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select conference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CVPR">CVPR - Computer Vision and Pattern Recognition</SelectItem>
                        <SelectItem value="ICCV">ICCV - International Conference on Computer Vision</SelectItem>
                        <SelectItem value="ECCV">ECCV - European Conference on Computer Vision</SelectItem>
                        <SelectItem value="NeurIPS">NeurIPS - Neural Information Processing Systems</SelectItem>
                        <SelectItem value="ICML">ICML - International Conference on Machine Learning</SelectItem>
                        <SelectItem value="AAAI">AAAI - Association for the Advancement of AI</SelectItem>
                        <SelectItem value="IJCAI">IJCAI - International Joint Conference on AI</SelectItem>
                        <SelectItem value="WACV">WACV - Winter Conference on Applications of Computer Vision</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deadline">Submission Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={newPaper.deadline}
                      onChange={(e) => setNewPaper({...newPaper, deadline: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Current Status</Label>
                    <Select
                      value={newPaper.status}
                      onValueChange={(value) => setNewPaper({...newPaper, status: value})}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="submitted">Submitted</SelectItem>
                        <SelectItem value="under-review">Under Review</SelectItem>
                        <SelectItem value="revision-required">Revision Required</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="authors">Authors</Label>
                  <Input
                    id="authors"
                    value={newPaper.authors}
                    onChange={(e) => setNewPaper({...newPaper, authors: e.target.value})}
                    placeholder="e.g., John Doe, Jane Smith, Dr. Advisor Name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="abstract">Abstract</Label>
                  <textarea
                    id="abstract"
                    value={newPaper.abstract}
                    onChange={(e) => setNewPaper({...newPaper, abstract: e.target.value})}
                    placeholder="Brief abstract of your research paper..."
                    className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  />
                </div>

                <Button type="submit" className="w-full">Add Paper</Button>
              </form>
            </CardContent>
          </Card>

          <div className="w-1/2 space-y-4 h-full">
            <div className="flex justify-end">
              
            </div>
            <Card {...getRootProps()} className="border-dashed border-2 border-gray-300 p-6 text-center flex items-center justify-center cursor-pointer hover:border-gray-400 transition-colors">
              <input {...getInputProps()} />
              <CardContent>
                <IconCloudUpload size={48} className="mx-auto mb-4 text-gray-400" />
                {isDragActive ? (
                  <p>Drop the files here</p>
                ) : (
                  <p>Drop your paper PDFs here, or click to select files</p>
                )}
                <div className="mt-4 space-y-2">
                  {files.map(file => (
                    <Card key={file.name} className="p-3 flex justify-between items-center">
                      <span className="truncate">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(file.name);
                        }}
                      >
                        Remove
                      </Button>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="conferences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Conference Information</CardTitle>
              <CardDescription>Major computer science conferences for research submissions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Submission Guidelines</h4>
                <ul className="text-sm space-y-1">
                  <li>• Check official conference websites for current deadlines</li>
                  <li>• Deadlines and dates change annually</li>
                  <li>• Review submission requirements early</li>
                  <li>• Plan your submission timeline carefully</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Paper Details Dialog */}
      <Dialog open={selectedPaper !== null} onOpenChange={() => setSelectedPaper(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedPaper?.title}</DialogTitle>
          </DialogHeader>
          {selectedPaper && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Conference</Label>
                  <p className="font-medium">{selectedPaper.conference}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedPaper.status)}</div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Deadline</Label>
                  <p className="font-medium">{selectedPaper.deadline ? new Date(selectedPaper.deadline).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Submitted</Label>
                  <p className="font-medium">
                    {selectedPaper.submissiondate ? new Date(selectedPaper.submissiondate).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : 'N/A'}
                  </p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Authors</Label>
                <p className="font-medium">{selectedPaper.authors}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Abstract</Label>
                <p className="text-sm mt-1 p-3 bg-muted rounded-md">{selectedPaper.abstract}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* PDF Viewer Dialog */}
      <Dialog open={viewingPDF !== null} onOpenChange={closePDFViewer}>
        <DialogContent className="max-w-7xl w-[95vw] h-[95vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {viewingPDF}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 p-6 overflow-hidden">
            {pdfUrl && (
              <iframe
                src={pdfUrl}
                className="w-full h-full border-0 rounded-lg"
                title={viewingPDF}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Paper Dialog */}
      <Dialog open={editingPaper !== null} onOpenChange={() => setEditingPaper(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              Edit Paper
            </DialogTitle>
          </DialogHeader>
          {editingPaper && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Paper Title</Label>
                  <Input
                    id="edit-title"
                    value={editingPaper.title}
                    onChange={(e) => setEditingPaper({...editingPaper, title: e.target.value})}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-conference">Conference</Label>
                  <Select
                    value={editingPaper.conference}
                    onValueChange={(value) => setEditingPaper({...editingPaper, conference: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select conference" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CVPR">CVPR - Computer Vision and Pattern Recognition</SelectItem>
                      <SelectItem value="ICCV">ICCV - International Conference on Computer Vision</SelectItem>
                      <SelectItem value="ECCV">ECCV - European Conference on Computer Vision</SelectItem>
                      <SelectItem value="NeurIPS">NeurIPS - Neural Information Processing Systems</SelectItem>
                      <SelectItem value="ICML">ICML - International Conference on Machine Learning</SelectItem>
                      <SelectItem value="AAAI">AAAI - Association for the Advancement of AI</SelectItem>
                      <SelectItem value="IJCAI">IJCAI - International Joint Conference on AI</SelectItem>
                      <SelectItem value="WACV">WACV - Winter Conference on Applications of Computer Vision</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-deadline">Submission Deadline</Label>
                  <Input
                    id="edit-deadline"
                    type="date"
                    value={editingPaper.deadline}
                    onChange={(e) => setEditingPaper({...editingPaper, deadline: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select
                    value={editingPaper.status}
                    onValueChange={(value) => setEditingPaper({...editingPaper, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="under-review">Under Review</SelectItem>
                      <SelectItem value="revision-required">Revision Required</SelectItem>
                      <SelectItem value="accepted">Accepted</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-authors">Authors</Label>
                <Input
                  id="edit-authors"
                  value={editingPaper.authors || ''}
                  onChange={(e) => setEditingPaper({...editingPaper, authors: e.target.value})}
                  placeholder="e.g., John Doe, Jane Smith"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-abstract">Abstract</Label>
                <textarea
                  id="edit-abstract"
                  value={editingPaper.abstract || ''}
                  onChange={(e) => setEditingPaper({...editingPaper, abstract: e.target.value})}
                  className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingPaper(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
