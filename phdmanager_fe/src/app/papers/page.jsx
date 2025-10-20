"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { addPaper } from "@/backend/repositories/docRepository.js"
export default function Page() {
  const [papers, setPapers] = useState([]);

  const [newPaper, setNewPaper] = useState({
    title: "",
    conference: "",
    submissiondate: "",
    deadline: "",
    status: "",
    authors: "",
    abstract: ""
  });
  
  const[today, setToday] = useState("");
  useEffect(()=>{
    setToday(new Date().toLocaleDateString());
  },[]);
  const handleSubmitPaper = async (e) => {
    e.preventDefault();
    const paper = {
      id: papers.length + 1,
      ...newPaper,
      submissiondate: today
    };
    const {success, error}=await addPaper(paper);
    if(!success)
    {
      alert(error.message)
    }
    else
    {
      setPapers([...papers, paper]);
    }
    setNewPaper({
      title: "",
      conference: "",
      submissiondate: "",
      deadline: "",
      status: "",
      authors: "",
      abstract: ""
    });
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
    return <Badge className={colors[status] || "bg-gray-100 text-gray-800"}>{status.toUpperCase().replace('-', ' ')}</Badge>;
  };

  const totalPapers = papers.length;
  const acceptedPapers = papers.filter(p => p.status === 'accepted').length;
  const underReviewPapers = papers.filter(p => p.status === 'under-review' || p.status === 'submitted').length;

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
      </div>

      <Tabs defaultValue="papers" className="space-y-4">
        <TabsList>
          <TabsTrigger value="papers">My Papers</TabsTrigger>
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
              {papers.length === 0 ? (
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
                        <TableCell>{paper.deadline}</TableCell>
                        <TableCell>{getStatusBadge(paper.status)}</TableCell>
                        <TableCell className="text-sm">{paper.authors}</TableCell>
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

        <TabsContent value="submit" className="space-y-4">
          <Card>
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
    </div>
  );
}