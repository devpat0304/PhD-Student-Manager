"use client";
import React, {useState, useEffect, useCallback} from 'react';
import { supabase } from '@/supabase/superBaseClient.js';
import { getReports, addReport, deleteReport, updateReport, getLabStudents } from '@/backend/repositories/docRepository';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {useDropzone} from 'react-dropzone';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { IconCloudUpload } from "@tabler/icons-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Eye, Trash2, MoreVertical, Download, Pencil, X } from "lucide-react";

export default function Page() {
  const [session, setSession] = useState(null)
  const [uploadedPDFs, setUploadedPDFs] = useState([])
  const [selectedPDF, setSelectedPDF] = useState(null)
  const [pdfUrl, setPdfUrl] = useState(null)
  const [labStudents, setLabStudents] = useState([])
  const [viewingReport, setViewingReport] = useState(null)
  const [editingReport, setEditingReport] = useState(null)
  const [loading, setLoading] = useState(false);
  const [totalReports, setTotalReports] = useState(0);
  const [approvedReports, setApprovedReports] = useState(0);
  const [underReviewReports, setUnderReviewReports] = useState(0);

  const fetchLabStudents = async () => {
    const result = await getLabStudents()
    if (result.success) {
      setLabStudents(result.data)
    }
    // No error logging - empty list is acceptable
  }

  const fetchReports = async () => {
    const result = await getReports()
    if (result.success) {
      // Map database fields to component fields
      const mappedReports = result.data.map(r => ({
        id: r.id,
        title: r.title,
        type: r.report_type,
        submissionDate: r.submission_date ? new Date(r.submission_date).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : '',
        submissionDateRaw: r.submission_date, // Keep raw date for editing
        status: r.status,
        authors: r.authors,
        summary: r.summary,
        fileName: r.file_name,
        authorId: r.author_id,
        authorName: r.authorName || r.profiles?.full_name || 'Unknown',
        coAuthorIds: r.co_author_ids || [] // Map co-author IDs from database
      }))

      setTotalReports(reports.length);
      setApprovedReports(reports.filter(r => r.status === 'approved').length);
      setUnderReviewReports(reports.filter(r => r.status === 'under-review' || r.status === 'submitted').length);
      setReports(mappedReports)
    } else {
      console.error('Error fetching reports:', result.error)
    }
  }

  const fetchUploadedPDFs = async (userId) => {
    if (!userId) {
      console.log('No userId provided to fetchUploadedPDFs')
      return
    }

    console.log('Fetching PDFs for user:', userId)

    try {
      const { data, error } = await supabase.storage
        .from('Reports')
        .list(userId, {
          limit: 100,
          offset: 0,
          sortBy: { column: 'created_at', order: 'desc' }
        })

      console.log('Storage list response:', { data, error })

      if (error) {
        console.error('Error fetching PDFs:', error)
        return
      }

      if (!data) {
        console.log('No data returned from storage')
        return
      }

      console.log('Files found:', data.length)

      // Filter for PDF files only
      const pdfFiles = data.filter(file => file.name && file.name.toLowerCase().endsWith('.pdf'))
      console.log('PDF files:', pdfFiles)
      setUploadedPDFs(pdfFiles)
    } catch (err) {
      console.error('Exception fetching PDFs:', err)
    }
  }

  const viewPDF = async (fileName) => {
    if (!session) return

    const filePath = `${session.user.id}/${fileName}`
    const { data, error } = await supabase.storage
      .from('Reports')
      .createSignedUrl(filePath, 3600) // URL valid for 1 hour

    if (error) {
      console.error('Error getting signed URL:', error)
      return
    }

    setPdfUrl(data.signedUrl)
    setSelectedPDF(fileName)
  }

  const closePDFViewer = () => {
    setSelectedPDF(null)
    setPdfUrl(null)
  }

  const deletePDF = async (fileName) => {
    if (!session) return

    if (!confirm(`Are you sure you want to delete "${fileName}"?`)) return

    const filePath = `${session.user.id}/${fileName}`
    const { error } = await supabase.storage
      .from('Reports')
      .remove([filePath])

    if (error) {
      console.error('Error deleting PDF:', error)
      alert('Failed to delete file')
      return
    }

    // Refresh the list
    await fetchUploadedPDFs(session.user.id)
  }

  const downloadPDF = async (fileName) => {
    if (!session) return

    const filePath = `${session.user.id}/${fileName}`
    const { data, error } = await supabase.storage
      .from('Reports')
      .download(filePath)

    if (error) {
      console.error('Error downloading PDF:', error)
      alert('Failed to download file')
      return
    }

    // Create download link
    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    const getSession = async () => {
      setLoading(true);

      const { data } = await supabase.auth.getSession();
      setSession(data.session);

      if (data.session) {
        await Promise.all([
          fetchUploadedPDFs(data.session.user.id),
          fetchReports(),
          fetchLabStudents(),
        ]);
      }

      setLoading(false);
    };

    getSession();
  }, []);


  const[files, setFiles]= useState([])
  const onDrop= useCallback(acceptedFiles => {
      setFiles(prev => [...prev, ...acceptedFiles]);//append new files
      console.log("Added "+ acceptedFiles.map(f=> f.name).join(", "));
  },[])
  const removeFile=(filename)=> {
      //goes through current array of files and only keeps those that don't have the same name as the one we want to remove
      setFiles(prev=>prev.filter(file=>file.name !==filename)); 
  }
  const uploadFiles= async(filesToUpload)=>{
      if(!session){
          console.log("No session yet")
          alert("Login first")
          return
      }
      for(const file of filesToUpload){
          const formData=new FormData()
          formData.append("file", file)

          const response = await fetch("/api/reports",{
              method: "POST",
              headers: {
                  authorization: `Bearer ${session.access_token}`
              },
              body: formData,
          })

          const data=await response.json()
          console.log("Upload Response: ", data)

          // Handle different response types
          if (data.success) {
            console.log(`Successfully uploaded ${file.name}`)
          } else if (data.code === "DUPLICATE") {
            alert(`File "${file.name}" already exists`)
          } else if (data.error) {
            alert(`Error uploading ${file.name}: ${data.error}`)
          }
      }
      // Clear files after upload and refresh list
      setFiles([])
      if (session?.user?.id) {
        await fetchUploadedPDFs(session.user.id)
      }
  }
  //getting necessary event handlers to apply to containers
  const {getRootProps, getInputProps, isDragActive}= useDropzone({onDrop})
  const [reports, setReports] = useState([]);

  const [newReport, setNewReport] = useState({
    title: "",
    type: "",
    submissionDate: new Date().toISOString().split('T')[0], // Default to today
    status: "",
    summary: "",
    authorIds: [],
    coAuthorIds: []
  });

  const handleSubmitReport = async (e) => {
    e.preventDefault();

    // Pass the first author as authorId for backward compatibility
    const reportData = {
      ...newReport,
      authorId: newReport.authorIds[0] || '',
      authorIds: newReport.authorIds,
      coAuthorIds: newReport.coAuthorIds || []
    };

    const result = await addReport(reportData)

    if (result.success) {
      // Refresh reports list from database
      await fetchReports()
      setNewReport({
        title: "",
        type: "",
        submissionDate: new Date().toISOString().split('T')[0], // Reset to today
        status: "",
        summary: "",
        authorIds: [],
        coAuthorIds: []
      });
    } else {
      console.error('Error adding report:', result.error)
      alert('Failed to add report: ' + (result.error?.message || 'Unknown error'))
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      draft: "bg-gray-100 text-gray-800",
      submitted: "bg-blue-100 text-blue-800",
      "under-review": "bg-yellow-100 text-yellow-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      "revision-required": "bg-orange-100 text-orange-800"
    };
    return <Badge className={colors[status] || "bg-gray-100 text-gray-800"}>{status.toUpperCase().replace('-', ' ')}</Badge>;
  };

  // Handler for viewing a report
  const handleViewReport = (report) => {
    setViewingReport(report);
  };

  // Handler for editing a report
  const handleEditReport = (report) => {
    // Convert single authorId to array for multi-select
    const authorIds = report.authorIds || (report.authorId ? [String(report.authorId)] : []);
    // Parse coAuthorIds from the report if stored, otherwise empty array
    const coAuthorIds = report.coAuthorIds || [];
    setEditingReport({
      ...report,
      submissionDate: report.submissionDateRaw || new Date().toISOString().split('T')[0],
      authorIds: authorIds,
      coAuthorIds: coAuthorIds
    });
  };

  // Handler for deleting a report
  const handleDeleteReport = async (reportId) => {
    if (!confirm('Are you sure you want to delete this report?')) return;

    const result = await deleteReport(reportId);
    if (result.success) {
      await fetchReports();
    } else {
      alert('Failed to delete report: ' + (result.error?.message || 'Unknown error'));
    }
  };

  // Handler for saving edited report
  const handleSaveEdit = async (e) => {
    e.preventDefault();

    const result = await updateReport(editingReport.id, {
      title: editingReport.title,
      type: editingReport.type,
      submissionDate: editingReport.submissionDate,
      status: editingReport.status,
      summary: editingReport.summary,
      authorId: editingReport.authorIds?.[0] || editingReport.authorId,
      authorIds: editingReport.authorIds,
      coAuthorIds: editingReport.coAuthorIds || []
    });

    if (result.success) {
      setEditingReport(null);
      await fetchReports();
    } else {
      alert('Failed to update report: ' + (result.error?.message || 'Unknown error'));
    }
  };

  // const totalReports = reports.length;
  // const approvedReports = reports.filter(r => r.status === 'approved').length;
  // const underReviewReports = reports.filter(r => r.status === 'under-review' || r.status === 'submitted').length;

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Reports</h1>
          <p className="text-muted-foreground">Manage your research and project reports</p>
        </div>
      </div>


      {/* Summary Cards */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        { loading && (!totalReports || !approvedReports || !underReviewReports) ? (
                  <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                <Skeleton className="h-[32px] w-[20px]" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">All tracked reports</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <Skeleton className="h-[32px] w-[20px]" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Reports approved</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Under Review</CardTitle>
                <Skeleton className="h-[32px] w-[20px]" />
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Reports awaiting approval</p>
            </CardContent>
          </Card>
        </>
        ) : (
        <>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
              <span className="text-2xl font-bold">{totalReports}</span>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">All tracked reports</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Approved</CardTitle>
              <span className="text-2xl font-bold text-green-600">{approvedReports}</span>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Reports approved</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Under Review</CardTitle>
              <span className="text-2xl font-bold text-blue-600">{underReviewReports}</span>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Reports awaiting approval</p>
            </CardContent>
          </Card>
        </>
        )
      }
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">My Reports</TabsTrigger>
          <TabsTrigger value="pdfs">Uploaded PDFs</TabsTrigger>
          <TabsTrigger value="submit">Submit New</TabsTrigger>
          <TabsTrigger value="types">Report Types</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-4">
        <Card>
          <>
            <CardHeader>
              <CardTitle>Report List</CardTitle>
              <CardDescription>
                Track all your reports and their status
              </CardDescription>
            </CardHeader>

            <CardContent>
              {loading ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Submission Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Authors</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow >
                      <TableCell>
                        <div>
                          <Skeleton className="h-[22px] w-[87.4px]" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Skeleton className="h-[22px] w-[51.24px]" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Skeleton className="h-[22px] w-[127.05px]" />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Skeleton className="h-[22px] w-[73.95px]" />
                        </div>                  
                      </TableCell>
                      <TableCell>
                        <div>
                          <Skeleton className="h-[22px] w-[136.62px]" />
                        </div>                     
                      </TableCell>
                      <TableCell>
                        <div>
                          <Skeleton className="h-[22px] w-[38px]" />
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              ) : reports.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">
                    No reports submitted yet
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Add a report to start tracking progress
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Submission Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Authors</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{report.title}</div>
                            <div className="text-sm text-muted-foreground line-clamp-2">
                              {report.summary}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {report.type}
                        </TableCell>
                        <TableCell>{report.submissionDate}</TableCell>
                        <TableCell>
                          {getStatusBadge(report.status)}
                        </TableCell>
                        <TableCell className="text-sm">
                          {report.authors}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewReport(report)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditReport(report)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => handleDeleteReport(report.id)}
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
              )}
            </CardContent>
          </>
        </Card>
        </TabsContent>

        <TabsContent value="pdfs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Uploaded PDF Files</CardTitle>
              <CardDescription>View and manage your uploaded PDF documents</CardDescription>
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
              <CardTitle>Submit New Report</CardTitle>
              <CardDescription>Add a new report to track its progress</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitReport} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Report Title</Label>
                    <Input
                      id="title"
                      value={newReport.title}
                      onChange={(e) => setNewReport({...newReport, title: e.target.value})}
                      placeholder="e.g., Semester Progress Report"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="type">Report Type</Label>
                    <Select
                      value={newReport.type}
                      onValueChange={(value) => setNewReport({...newReport, type: value})}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="progress">Progress</SelectItem>
                        <SelectItem value="final">Final</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="submissionDate">Submission Date</Label>
                    <Input
                      id="submissionDate"
                      type="date"
                      value={newReport.submissionDate}
                      onChange={(e) => setNewReport({...newReport, submissionDate: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Current Status</Label>
                    <Select
                      value={newReport.status}
                      onValueChange={(value) => setNewReport({...newReport, status: value})}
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
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="authorIds">Authors (Lab Members)</Label>
                  {labStudents.length > 0 ? (
                    <div className="space-y-2">
                      {/* Selected authors as chips */}
                      {newReport.authorIds.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {newReport.authorIds.map((authorId) => {
                            const student = labStudents.find(s => String(s.id) === authorId);
                            return (
                              <Badge key={authorId} variant="secondary" className="flex items-center gap-1 pr-1">
                                {student?.name || 'Unknown'}
                                <button
                                  type="button"
                                  onClick={() => setNewReport({
                                    ...newReport,
                                    authorIds: newReport.authorIds.filter(id => id !== authorId)
                                  })}
                                  className="ml-1 hover:bg-muted rounded-full p-0.5"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            );
                          })}
                        </div>
                      )}
                      {/* Dropdown to add more authors */}
                      <Select
                        value=""
                        onValueChange={(value) => {
                          if (value && !newReport.authorIds.includes(value)) {
                            setNewReport({...newReport, authorIds: [...newReport.authorIds, value]});
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={newReport.authorIds.length > 0 ? "Add another author..." : "Select authors"} />
                        </SelectTrigger>
                        <SelectContent>
                          {labStudents
                            .filter(student => !newReport.authorIds.includes(String(student.id)))
                            .map((student) => (
                              <SelectItem key={student.id} value={String(student.id)}>
                                {student.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      {newReport.authorIds.length === 0 && (
                        <p className="text-xs text-muted-foreground">Select at least one author</p>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground p-2 border rounded-md bg-muted">
                      No students found in your lab. Please add students first.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="coAuthors">Co-Authors (Optional)</Label>
                  {labStudents.length > 0 ? (
                    <div className="space-y-2">
                      {/* Selected co-authors as chips */}
                      {newReport.coAuthorIds?.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {newReport.coAuthorIds.map((coAuthorId) => {
                            const student = labStudents.find(s => String(s.id) === coAuthorId);
                            return (
                              <Badge key={coAuthorId} variant="outline" className="flex items-center gap-1 pr-1">
                                {student?.name || 'Unknown'}
                                <button
                                  type="button"
                                  onClick={() => setNewReport({
                                    ...newReport,
                                    coAuthorIds: newReport.coAuthorIds.filter(id => id !== coAuthorId)
                                  })}
                                  className="ml-1 hover:bg-muted rounded-full p-0.5"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            );
                          })}
                        </div>
                      )}
                      {/* Dropdown to add co-authors */}
                      <Select
                        value=""
                        onValueChange={(value) => {
                          if (value && !newReport.coAuthorIds?.includes(value) && !newReport.authorIds?.includes(value)) {
                            setNewReport({
                              ...newReport,
                              coAuthorIds: [...(newReport.coAuthorIds || []), value]
                            });
                          }
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={newReport.coAuthorIds?.length > 0 ? "Add another co-author..." : "Select co-authors"} />
                        </SelectTrigger>
                        <SelectContent>
                          {labStudents
                            .filter(student =>
                              !newReport.coAuthorIds?.includes(String(student.id)) &&
                              !newReport.authorIds?.includes(String(student.id))
                            )
                            .map((student) => (
                              <SelectItem key={student.id} value={String(student.id)}>
                                {student.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground p-2 border rounded-md bg-muted">
                      No lab members available.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="summary">Summary</Label>
                  <textarea
                    id="summary"
                    value={newReport.summary}
                    onChange={(e) => setNewReport({...newReport, summary: e.target.value})}
                    placeholder="Brief summary of your report..."
                    className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    required
                  />
                </div>

                <Button type="submit" className="w-full cursor-pointer">Add Report</Button>
              </form>
            </CardContent>
          </Card>
          <div className="w-1/2 space-y-4 h-full">
            <div className="flex justify-end">
              <Button className="cursor-pointer" variant="default" onClick={(e)=>{
                  e.stopPropagation();
                  uploadFiles(files);
                }}
              >
                Upload
              </Button>
            </div>
            <Card {...getRootProps()} className="border-dashed border-2 border-gray-300 p-6 text-center flex items-center justify-center" >
              <input {...getInputProps()}/>
              <CardContent>
                <IconCloudUpload size={48} className="mx-auto mb-4 text-gray-400"/>
                  {isDragActive ? (
                  <p>Drop the files here</p> ) :
                  (<p>Drop your files here, or click <i className='font-bold'>Upload</i> to select files</p>

                  )}
                  <div className="mt-4 space-y-2">
                      {files.map(file => (
                      <Card key={file.name} className="p-3 flex justify-between items-center">
                          <span>{file.name} ({file.size} bytes)</span>
                          <Button variant="outline" size="sm" onClick={(e) =>{ 
                              e.stopPropagation();
                              removeFile(file.name)}
                          }>
                          Remove
                          </Button>
                      </Card>
                      ))}
                  </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="types" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Report Types</CardTitle>
              <CardDescription>Common report categories for tracking</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Tips</h4>
                <ul className="text-sm space-y-1">
                  <li>• Define report types clearly</li>
                  <li>• Track deadlines for each type</li>
                  <li>• Keep summaries concise</li>
                  <li>• Update status regularly</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* PDF Viewer Dialog */}
      <Dialog open={selectedPDF !== null} onOpenChange={closePDFViewer}>
        <DialogContent className="max-w-7xl w-[95vw] h-[95vh] flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {selectedPDF}
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 p-6 overflow-hidden">
            {pdfUrl && (
              <iframe
                src={pdfUrl}
                className="w-full h-full border-0 rounded-lg"
                title={selectedPDF}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* View Report Dialog */}
      <Dialog open={viewingReport !== null} onOpenChange={() => setViewingReport(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Report Details
            </DialogTitle>
          </DialogHeader>
          {viewingReport && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground text-xs">Title</Label>
                  <p className="font-medium">{viewingReport.title}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Type</Label>
                  <p className="font-medium capitalize">{viewingReport.type}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Submission Date</Label>
                  <p className="font-medium">{viewingReport.submissionDate}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground text-xs">Status</Label>
                  <div className="mt-1">{getStatusBadge(viewingReport.status)}</div>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground text-xs">Authors</Label>
                  <p className="font-medium">{viewingReport.authors || viewingReport.authorName || 'None'}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground text-xs">Summary</Label>
                <p className="mt-1 text-sm">{viewingReport.summary}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Report Dialog */}
      <Dialog open={editingReport !== null} onOpenChange={() => setEditingReport(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5" />
              Edit Report
            </DialogTitle>
          </DialogHeader>
          {editingReport && (
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">Report Title</Label>
                  <Input
                    id="edit-title"
                    value={editingReport.title}
                    onChange={(e) => setEditingReport({...editingReport, title: e.target.value})}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-type">Report Type</Label>
                  <Select
                    value={editingReport.type}
                    onValueChange={(value) => setEditingReport({...editingReport, type: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="progress">Progress</SelectItem>
                      <SelectItem value="final">Final</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="project">Project</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-submissionDate">Submission Date</Label>
                  <Input
                    id="edit-submissionDate"
                    type="date"
                    value={editingReport.submissionDate}
                    onChange={(e) => setEditingReport({...editingReport, submissionDate: e.target.value})}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status</Label>
                  <Select
                    value={editingReport.status}
                    onValueChange={(value) => setEditingReport({...editingReport, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="under-review">Under Review</SelectItem>
                      <SelectItem value="revision-required">Revision Required</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-authorIds">Authors (Lab Members)</Label>
                {labStudents.length > 0 ? (
                  <div className="space-y-2">
                    {/* Selected authors as chips */}
                    {editingReport.authorIds?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {editingReport.authorIds.map((authorId) => {
                          const student = labStudents.find(s => String(s.id) === authorId);
                          return (
                            <Badge key={authorId} variant="secondary" className="flex items-center gap-1 pr-1">
                              {student?.name || 'Unknown'}
                              <button
                                type="button"
                                onClick={() => setEditingReport({
                                  ...editingReport,
                                  authorIds: editingReport.authorIds.filter(id => id !== authorId)
                                })}
                                className="ml-1 hover:bg-muted rounded-full p-0.5"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                    {/* Dropdown to add more authors */}
                    <Select
                      value=""
                      onValueChange={(value) => {
                        if (value && !editingReport.authorIds?.includes(value)) {
                          setEditingReport({
                            ...editingReport,
                            authorIds: [...(editingReport.authorIds || []), value]
                          });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={editingReport.authorIds?.length > 0 ? "Add another author..." : "Select authors"} />
                      </SelectTrigger>
                      <SelectContent>
                        {labStudents
                          .filter(student => !editingReport.authorIds?.includes(String(student.id)))
                          .map((student) => (
                            <SelectItem key={student.id} value={String(student.id)}>
                              {student.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground p-2 border rounded-md bg-muted">
                    No students found in your lab.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-coAuthors">Co-Authors (Optional)</Label>
                {labStudents.length > 0 ? (
                  <div className="space-y-2">
                    {/* Selected co-authors as chips */}
                    {editingReport.coAuthorIds?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {editingReport.coAuthorIds.map((coAuthorId) => {
                          const student = labStudents.find(s => String(s.id) === coAuthorId);
                          return (
                            <Badge key={coAuthorId} variant="outline" className="flex items-center gap-1 pr-1">
                              {student?.name || 'Unknown'}
                              <button
                                type="button"
                                onClick={() => setEditingReport({
                                  ...editingReport,
                                  coAuthorIds: editingReport.coAuthorIds.filter(id => id !== coAuthorId)
                                })}
                                className="ml-1 hover:bg-muted rounded-full p-0.5"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                    {/* Dropdown to add co-authors */}
                    <Select
                      value=""
                      onValueChange={(value) => {
                        if (value && !editingReport.coAuthorIds?.includes(value) && !editingReport.authorIds?.includes(value)) {
                          setEditingReport({
                            ...editingReport,
                            coAuthorIds: [...(editingReport.coAuthorIds || []), value]
                          });
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={editingReport.coAuthorIds?.length > 0 ? "Add another co-author..." : "Select co-authors"} />
                      </SelectTrigger>
                      <SelectContent>
                        {labStudents
                          .filter(student =>
                            !editingReport.coAuthorIds?.includes(String(student.id)) &&
                            !editingReport.authorIds?.includes(String(student.id))
                          )
                          .map((student) => (
                            <SelectItem key={student.id} value={String(student.id)}>
                              {student.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground p-2 border rounded-md bg-muted">
                    No lab members available.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-summary">Summary</Label>
                <textarea
                  id="edit-summary"
                  value={editingReport.summary || ''}
                  onChange={(e) => setEditingReport({...editingReport, summary: e.target.value})}
                  className="min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setEditingReport(null)}>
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
