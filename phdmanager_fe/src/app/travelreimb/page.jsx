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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getExpenses, addExpense, deleteExpense, uploadReceipt, getReceiptUrl } from "@/backend/repositories/docRepository";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner"

export default function Page() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [receiptUrl, setReceiptUrl] = useState(null);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [approvedExpenses, setApprovedExpenses] = useState(0);
  const [pendingExpenses, setPendingExpenses] = useState(0);

  const [newExpense, setNewExpense] = useState({
    title: "",
    category: "",
    amount: "",
    date: new Date().toISOString().split('T')[0],
    description: ""
  });

  const fetchExpenses = async () => {
    setLoading(true);
    const result = await getExpenses();
    if (result.success) {
      setExpenses(result.data);
      setTotalExpenses(expenses.reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0));
      setApprovedExpenses(expenses.filter(e => e.status === 'approved').reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0));
      setPendingExpenses(expenses.filter(e => e.status === 'pending' || e.status === 'reviewing').reduce((sum, expense) => sum + parseFloat(expense.amount || 0), 0));

    } else {
      console.error("Failed to fetch expenses:", result.error);
    }
    setLoading(false);
  };


  // Fetch expenses on mount
  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      let receiptPath = null;

      // Upload receipt if file is selected
      if (selectedFile) {
        const uploadResult = await uploadReceipt(selectedFile);
        if (uploadResult.success) {
          receiptPath = uploadResult.data.path;
        } else {
          console.error("Failed to upload receipt:", uploadResult.error);
          alert("Failed to upload receipt. Please try again.");
          setSubmitting(false);
          return;
        }
      }

      // Add expense to database
      const result = await addExpense({
        ...newExpense,
        receiptPath
      });

      if (result.success) {
        // Refresh expenses list
        await fetchExpenses();
        // Reset form
        setNewExpense({
          title: "",
          category: "",
          amount: "",
          date: new Date().toISOString().split('T')[0],
          description: ""
        });
        setSelectedFile(null);
        // Reset file input
        const fileInput = document.getElementById('receipts');
        if (fileInput) fileInput.value = '';
      } else {
        console.error("Failed to add expense:", result.error);
        alert("Failed to submit expense. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting expense:", error);
      alert("An error occurred. Please try again.");
    }

    setSubmitting(false);
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    const result = await deleteExpense(expenseId);
    if (result.success) {
      await fetchExpenses();
    } else {
      console.error("Failed to delete expense:", result.error);
      alert("Failed to delete expense. Please try again.");
    }
  };

  const handleViewExpense = async (expense) => {
    setSelectedExpense(expense);
    setReceiptUrl(null);
    setViewDialogOpen(true);

    if (expense.receipt_url) {
      const result = await getReceiptUrl(expense.receipt_url);
      if (result.success) {
        setReceiptUrl(result.data.url);
      }
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      reviewing: "bg-blue-100 text-blue-800",
      approved: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800"
    };
    return <Badge className={colors[status] || colors.pending}>{(status || 'pending').toUpperCase()}</Badge>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Travel & Reimbursements</h1>
          <p className="text-muted-foreground">Manage your research and conference travel expenses</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        { loading ? (        
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                  <Skeleton className="h-[32px] w-[80px]" />
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-muted-foreground">All submitted expenses</p>
                </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                  <Skeleton className="h-[32px] w-[80px]" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Ready for reimbursement</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <Skeleton className="h-[32px] w-[80px]" />
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Under review</p>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <span className="text-2xl font-bold">${totalExpenses.toFixed(2)}</span>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">All submitted expenses</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Approved</CardTitle>
                <span className="text-2xl font-bold text-green-600">${approvedExpenses.toFixed(2)}</span>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Ready for reimbursement</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <span className="text-2xl font-bold text-yellow-600">${pendingExpenses.toFixed(2)}</span>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Under review</p>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Tabs defaultValue="expenses" className="space-y-4">
        <TabsList>
          <TabsTrigger value="expenses">My Expenses</TabsTrigger>
          <TabsTrigger value="submit">Submit New</TabsTrigger>
          <TabsTrigger value="guidelines">Guidelines</TabsTrigger>
        </TabsList>

        <TabsContent value="expenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Expense History</CardTitle>
              <CardDescription>Track all your submitted travel and research expenses</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
              <div className="flex flex-col items-center justify-center py-8">
                <span className="text-lg">Loading Expenses...</span>
                <Spinner className="size-8" />
              </div>              
              ) : expenses.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No expenses submitted yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {expenses.map((expense) => (
                      <TableRow key={expense.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{expense.title}</div>
                            <div className="text-sm text-muted-foreground">{expense.description}</div>
                          </div>
                        </TableCell>
                        <TableCell className="capitalize">{expense.category}</TableCell>
                        <TableCell>{formatDate(expense.expense_date)}</TableCell>
                        <TableCell>${parseFloat(expense.amount || 0).toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(expense.status)}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewExpense(expense)}>View</Button>
                            <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteExpense(expense.id)}>Delete</Button>
                          </div>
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
              <CardTitle>Submit New Expense</CardTitle>
              <CardDescription>Submit your travel or research-related expenses for reimbursement</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitExpense} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Expense Title</Label>
                    <Input
                      id="title"
                      value={newExpense.title}
                      onChange={(e) => setNewExpense({...newExpense, title: e.target.value})}
                      placeholder="e.g., ICML Conference 2024"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={newExpense.category}
                      onValueChange={(value) => setNewExpense({...newExpense, category: value})}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conference">Conference</SelectItem>
                        <SelectItem value="research">Research Travel</SelectItem>
                        <SelectItem value="fieldwork">Field Work</SelectItem>
                        <SelectItem value="workshop">Workshop/Seminar</SelectItem>
                        <SelectItem value="collaboration">Research Collaboration</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount ($)</Label>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      value={newExpense.amount}
                      onChange={(e) => setNewExpense({...newExpense, amount: e.target.value})}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Expense Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newExpense.date}
                      onChange={(e) => setNewExpense({...newExpense, date: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={newExpense.description}
                    onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                    placeholder="Brief description of the expense..."
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="receipts">Upload Receipts</Label>
                  <Input
                    id="receipts"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setSelectedFile(e.target.files[0] || null)}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold"
                  />
                  <p className="text-sm text-muted-foreground">Upload PDF, JPG, or PNG files (max 10MB each)</p>
                </div>

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Expense"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="guidelines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reimbursement Guidelines</CardTitle>
              <CardDescription>Important information about travel and research expense policies</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Eligible Expenses</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Conference registration</li>
                  <li>Transportation costs</li>
                  <li>Accommodation</li>
                  <li>Research materials</li>
                  <li>Field work expenses</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Required Documentation</h4>
                <ul className="list-disc list-inside space-y-1 text-sm">
                  <li>Original receipts</li>
                  <li>Conference acceptance letter (if applicable)</li>
                  <li>Advisor approval</li>
                  <li>Itemized bills</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* View Expense Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedExpense?.title}</DialogTitle>
            <DialogDescription>Expense Details</DialogDescription>
          </DialogHeader>
          {selectedExpense && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">Category</Label>
                  <p className="capitalize">{selectedExpense.category}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Amount</Label>
                  <p>${parseFloat(selectedExpense.amount || 0).toFixed(2)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Date</Label>
                  <p>{formatDate(selectedExpense.expense_date)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Status</Label>
                  <p>{getStatusBadge(selectedExpense.status)}</p>
                </div>
              </div>
              <div>
                <Label className="text-muted-foreground">Description</Label>
                <p>{selectedExpense.description || 'No description provided'}</p>
              </div>
              {selectedExpense.receipt_url && (
                <div>
                  <Label className="text-muted-foreground">Receipt</Label>
                  {receiptUrl ? (
                    selectedExpense.receipt_url.toLowerCase().endsWith('.pdf') ? (
                      <iframe
                        src={receiptUrl}
                        className="w-full h-96 border rounded mt-2"
                        title="Receipt PDF"
                      />
                    ) : (
                      <img
                        src={receiptUrl}
                        alt="Receipt"
                        className="max-w-full h-auto border rounded mt-2"
                      />
                    )
                  ) : (
                    <p className="text-sm text-muted-foreground mt-2">Loading receipt...</p>
                  )}
                </div>
              )}
              {!selectedExpense.receipt_url && (
                <div>
                  <Label className="text-muted-foreground">Receipt</Label>
                  <p className="text-sm text-muted-foreground mt-2">No receipt uploaded</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
