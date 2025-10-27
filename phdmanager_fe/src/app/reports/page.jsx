'use client';
import React, {useState, useEffect, useCallback} from 'react'
import {useDropzone} from 'react-dropzone';
import { Button } from "@/components/ui/button"
import {Card,CardContent,} from "@/components/ui/card"
import {  supabase } from '@/supabase/superBaseClient';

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
    return (
        <div>
            <div>Reports Page</div>
            <Card {...getRootProps()} className="border-dashed border-2 border-gray-300 p-6 text-center" >
                <input {...getInputProps()}/>
                <CardContent>
                    {isDragActive ? (
                    <p>Drop the files here</p> ) :
                    (<p>Drag 'n' drop your files here, or click to select files</p>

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
                    
                    <Button variant="default" onClick={(e)=>{
                        e.stopPropagation();
                        uploadFiles(files);
                    }}
                        >Upload
                    </Button>
                    
                </CardContent>
            </Card>
        </div>
    )

}