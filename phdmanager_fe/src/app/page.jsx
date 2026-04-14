import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {

  console.log("Yay :D");
  console.log("This is a test!");
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
            PhD Student Manager
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Designed for UTA's Computer Science & Engineering research labs. Eliminate scattered spreadsheets 
            and email chains with centralized PhD student oversight, equipment scheduling, and academic workflow automation.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-blue-600">👥</span>
                PhD Student Oversight
              </CardTitle>
              <CardDescription>
                Track UTA PhD students' weekly reports, course progress, and research milestones. 
                Monitor paper submissions to CVPR, WACV, and other target conferences.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-green-600">📊</span>
                Research Lab Analytics
              </CardTitle>
              <CardDescription>
                Monitor paper acceptance rates, grant proposal status, and lab productivity metrics. 
                Track progress toward PhD degree requirements and publication goals.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-purple-600">🔬</span>
                Equipment & Server Scheduling
              </CardTitle>
              <CardDescription>
                Reserve shared lab resources like event cameras, VR headsets, and GPU servers. 
                Prevent conflicts with transparent booking and priority override for critical projects.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-orange-600">📝</span>
                Weekly Report Management
              </CardTitle>
              <CardDescription>
                Automated PDF report submissions with deadline tracking. 
                Integrated supervisor review and "poke" notifications for late submissions.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-red-600">🏆</span>
                Conference & Grant Tracking
              </CardTitle>
              <CardDescription>
                Never miss CVPR, WACV deadlines with submission timeline management. 
                Track grant proposals and Overleaf document collaboration with confidentiality controls.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="text-teal-600">✈️</span>
                Conference Travel & Reimbursements
              </CardTitle>
              <CardDescription>
                Streamline UTA travel expense collection and reimbursement workflows. 
                Digital receipt management for conference attendance and research travel.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Get Started
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Choose your role to access the appropriate dashboard and features.
            </p>
            <div className="space-y-3">
              <Link href="/login" className="w-full">
                <Button className="w-full cursor-pointer" size="lg">
                  Sign In
                </Button>
              </Link>
              <Link href="/signup" className="w-full">
                <Button variant="outline" className="w-full cursor-pointer" size="lg">
                  Create Account
                </Button>
              </Link>
              {/* <Link href="/dashboard" className="w-full">
                <Button variant="ghost" className="w-full cursor-pointer" size="sm">
                  View Demo Dashboard
                </Button>
              </Link> */}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Built by GoalGetters for UTA CSE research labs to eliminate administrative overhead and enhance PhD student success.</p>
        </footer>
      </div>
    </div>
  );
}
