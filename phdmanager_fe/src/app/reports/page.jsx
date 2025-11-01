"use client";
import React, {useState, useEffect, useCallback} from 'react';
import { supabase } from '@/supabase/superBaseClient.js';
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

export default function Page() {
    const [session, setSession] = useState(null)

  useEffect(() => {
  const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      setSession(data.session)
  }
  getSession()
  }, [])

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
      }
  }
  //getting necessary event handlers to apply to containers
  const {getRootProps, getInputProps, isDragActive}= useDropzone({onDrop})
  const [reports, setReports] = useState([]);

  const [newReport, setNewReport] = useState({
    title: "",
    type: "",
    submissionDate: "",
    status: "",
    authors: "",
    summary: ""
  });

  const handleSubmitReport = (e) => {
    e.preventDefault();
    const report = {
      id: reports.length + 1,
      ...newReport,
      submittedAt: new Date().toLocaleDateString()
    };
    setReports([...reports, report]);
    setNewReport({
      title: "",
      type: "",
      submissionDate: "",
      status: "",
      authors: "",
      summary: ""
    });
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

  const totalReports = reports.length;
  const approvedReports = reports.filter(r => r.status === 'approved').length;
  const underReviewReports = reports.filter(r => r.status === 'under-review' || r.status === 'submitted').length;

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
      </div>

      <Tabs defaultValue="reports" className="space-y-4">
        <TabsList>
          <TabsTrigger value="reports">My Reports</TabsTrigger>
          <TabsTrigger value="submit">Submit New</TabsTrigger>
          <TabsTrigger value="types">Report Types</TabsTrigger>
        </TabsList>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Report List</CardTitle>
              <CardDescription>Track all your reports and their status</CardDescription>
            </CardHeader>
            <CardContent>
              {reports.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-4">No reports submitted yet</p>
                  <p className="text-sm text-muted-foreground">Add a report to start tracking progress</p>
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
                            <div className="text-sm text-muted-foreground line-clamp-2">{report.summary}</div>
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{report.type}</TableCell>
                        <TableCell>{report.submissionDate}</TableCell>
                        <TableCell>{getStatusBadge(report.status)}</TableCell>
                        <TableCell className="text-sm">{report.authors}</TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">View</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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
                  <Label htmlFor="authors">Authors</Label>
                  <Input
                    id="authors"
                    value={newReport.authors}
                    onChange={(e) => setNewReport({...newReport, authors: e.target.value})}
                    placeholder="e.g., John Doe, Jane Smith"
                    required
                  />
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
    </div>
  );
}
