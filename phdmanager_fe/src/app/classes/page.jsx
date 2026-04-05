"use client";
import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {fetchClasses, addClasses} from "../api/classes";
import { supabase } from "@/supabase/superBaseClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export default function Page() {
    const [year, setYear] = useState(new Date().getFullYear());
    const [years, setYears] = useState(Array.from({length: 7}, (_, i) => new Date().getFullYear() - i));
    const [semester, setSemester] = useState("Fall");
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formValues, setFormValues] = useState({
        classCode: "",
        courseName: "",
        yearTaken: year,
        semester: semester,
    })
    const [searchResultsClassCode, setSearchResultsClassCode] = useState([]);
    const [showClassCodeDropdown, setShowClassCodeDropdown] = useState(false);
    const [searchResultsCourseName, setSearchResultsCourseName] = useState([]);
    const [showCourseNameDropdown, setShowCourseNameDropdown] = useState(false);

    const loadClasses = async() => {
        setLoading(true);
        try{
            const data = await fetchClasses(year, semester);
            setClasses(data);
        }catch(error){
            console.error("Error fetching classes:", error);
        }finally{
            setLoading(false);
        }
    }
    
    const submitClass = async(classDB) =>{
        try{
            const response = await addClasses(classDB);
            console.log("Class added successfully:", response);
            // remove class from classes state
            setClasses((prevClasses) => [...prevClasses, response.data]);
        }catch(error){
            console.error("Error adding class:", error);
        }
    }

    async function handleSubmit(event) {
        event.preventDefault();
        if (!formValues.classCode.trim() || !formValues.courseName.trim()) {
            alert("Please fill in all required fields");
            return;
        }
        const classDB = {
            classCode: formValues.classCode.trim().toUpperCase(),
            courseName: formValues.courseName.trim(),
            yearTaken: formValues.yearTaken,
            semester: formValues.semester,
        }
        await submitClass(classDB);
        await loadClasses();
        // Reset form
        setFormValues({
            classCode: "",
            courseName: "",
            yearTaken: year,
            semester: semester,
        });
    }

    async function searchClassCode(classCode){
        if(!classCode.trim().toUpperCase()){
            setSearchResultsClassCode([]);
            setShowClassCodeDropdown(false);
            return;
        }
        try{
            const { data, error } = await supabase
            .from("classes")
            .select("*")
            .ilike("class_code", `%${classCode.trim().toUpperCase()}%`)
            .limit(5);
            if(error){
                console.error("Error searching class codes:", error);
                setSearchResultsClassCode([]);
                return;
            }
            setSearchResultsClassCode(data);
            setShowClassCodeDropdown(data.length > 0);
        }catch(error){
            console.error("Error searching class codes:", error);
            setSearchResultsClassCode([]);
        }
    }

    function handleSelectClassCode(selectedClass) {
        setFormValues((prevValues) => ({
            ...prevValues,
            classCode: selectedClass.class_code,
            courseName: selectedClass.course_name,
        }));
        setSearchResultsClassCode([]);
        setShowClassCodeDropdown(false);
    }

    function handleInputChange(e){
        const { name, value } = e.target;
        setFormValues((prevValues) => ({ ...prevValues, [name]: value }));
        if(name === "classCode"){
            searchClassCode(value);
        }else if(name === "courseName"){
            searchCourseName(value);
        }
    }

    async function searchCourseName(courseName){
        if(!courseName.trim()){
            setSearchResultsCourseName([]);
            setShowCourseNameDropdown(false);
            return;
        }
        try{
            const { data, error } = await supabase
            .from("classes")
            .select("*")
            .ilike("course_name", `%${courseName.trim()}%`)
            .limit(5);
            if(error){
                console.error("Error searching course names:", error);
                setSearchResultsCourseName([]);
                return;
            }
            setSearchResultsCourseName(data);
            setShowCourseNameDropdown(data.length > 0);
        }catch(error){
            console.error("Error searching course names:", error);
            setSearchResultsCourseName([]);
        }
    }

    function handleSelectCourseName(selectedClass) {
        setFormValues((prevValues) => ({
            ...prevValues,
            courseName: selectedClass.course_name,
            classCode: selectedClass.class_code,
        }));
        setSearchResultsCourseName([]);
        setShowCourseNameDropdown(false);
    }

    useEffect(() => {
        loadClasses();
    }, [year, semester]);
    
    return(
        <div className="w-full">
            <div className="flex justify-between items-center mb-6">
                <div>
                <h1 className="text-4xl font-bold">Classes</h1>
                <p className="text-muted-foreground text-sm">Manage your classes for the selected year and semester</p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button size="lg" className="cursor-pointer">Add Class</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                        <DialogTitle>Add a New Class</DialogTitle>
                        <DialogDescription>
                            Fill out the form below to add a new class.
                        </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2 relative">
                        <Label htmlFor="courseName">Course Name</Label>
                        <Input
                            id="courseName"
                            name="courseName"
                            type="text"
                            placeholder="e.g. Introduction to Computer Science"
                            value={formValues.courseName}
                            onChange={handleInputChange}
                            required
                            autoComplete="off"
                        />
                        {showCourseNameDropdown && searchResultsCourseName.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                                {searchResultsCourseName.map((cls) => (
                                    <button
                                        key={cls.id}
                                        type="button"
                                        onClick={() => handleSelectCourseName(cls)}
                                        className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b border-gray-200 last:border-b-0"
                                    >
                                        <div className="font-medium text-sm">{cls.course_name}</div>
                                        <div className="text-xs text-gray-500">{cls.class_code}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="space-y-2 relative">
                        <Label htmlFor="classCode">Class Code</Label>
                        <Input
                            id="classCode"
                            name="classCode"
                            type="text"
                            placeholder="e.g. CSE101"
                            value={formValues.classCode}
                            onChange={handleInputChange}
                            required
                            autoComplete="off"
                        />
                        {showClassCodeDropdown && searchResultsClassCode.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-md shadow-lg z-10 max-h-40 overflow-y-auto">
                                {searchResultsClassCode.map((cls) => (
                                    <button
                                        key={cls.id}
                                        type="button"
                                        onClick={() => handleSelectClassCode(cls)}
                                        className="w-full text-left px-3 py-2 hover:bg-gray-100 border-b border-gray-200 last:border-b-0"
                                    >
                                        <div className="font-medium text-sm">{cls.class_code}</div>
                                        <div className="text-xs text-gray-500">{cls.course_name}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="space-y-2">
                        
                        <Label htmlFor="YearTaken">Year Taken</Label>
                        <Select
                            value={formValues.yearTaken.toString()}
                            onValueChange={(value) => setFormValues((prevValues) => ({ ...prevValues, yearTaken: parseInt(value) }))}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {years.map((yr) => (
                                    <SelectItem key={yr} value={yr.toString()}>{yr}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="Semester">Semester</Label>
                        <Select
                            value={formValues.semester}
                            onValueChange={(value) => setFormValues((prevValues) => ({ ...prevValues, semester: value }))}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select Semester" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Fall">Fall</SelectItem>
                                <SelectItem value="Spring">Spring</SelectItem>
                                <SelectItem value="Summer">Summer</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Close</Button>
                        </DialogClose>
                        <Button type="submit">Add Class</Button>
                    </DialogFooter>
                </form>
                    </DialogContent>
                </Dialog>
            </div>
            {/* selection for year and semester for fetching */}
            <div className="flex gap-4 mb-8 items-center">
                <div className="flex gap-2">
                    <Select
                        value={semester}
                        onValueChange={(value) => setSemester(value)}
                    >
                        <SelectTrigger className="w-32 bg-white border border-gray-300 cursor-pointer">
                            <SelectValue placeholder="Select Semester" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Fall">Fall</SelectItem>
                            <SelectItem value="Spring">Spring</SelectItem>
                            <SelectItem value="Summer">Summer</SelectItem>
                        </SelectContent>
                    </Select>
                    <Select
                        value={year.toString()}
                        onValueChange={(value) => setYear(parseInt(value))}
                    >
                        <SelectTrigger className="w-32 bg-white border border-gray-300 cursor-pointer">
                            <SelectValue placeholder="Select Year" />  
                        </SelectTrigger>
                        <SelectContent>
                            {years.map((yr) => (
                                <SelectItem key={yr} value={yr.toString()}>{yr}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
                
            {/* card for class mapping */}
            <div className="mt-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-4">
                        <span className="text-lg">Loading Classes...</span>
                        <Spinner className="size-8" />
                    </div>
                ) : classes.length === 0 ? (
                    <div className="flex items-center justify-center py-12">
                        <p className="text-muted-foreground">No classes found for this semester</p>
                    </div>
                ) : (  
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {classes.map((cls) => (
                            <Card key={cls.id} className="hover:shadow-lg transition-shadow duration-300 cursor-pointer flex flex-col">
                                <CardHeader className="pb-3">   
                                    <CardTitle className="text-lg">{cls.classes?.class_code}</CardTitle>
                                    <CardDescription className="text-base text-gray-600">{cls.classes?.course_name}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-muted-foreground">Grade</span>
                                            <span className="text-lg font-semibold">{cls.grade || "NA"}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                                            <span>{cls.semester}</span>
                                            <span>{cls.year_taken}</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
        
    );
}