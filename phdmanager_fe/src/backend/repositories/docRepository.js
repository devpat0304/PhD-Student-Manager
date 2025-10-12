
import {supabase} from '../../supabase/superBaseClient';

export async function uploadReport(pdf) {
    /*bucketPath="public/Reports/"
    const {data, error} = await supabase.storage.from("Reports").upload(bucketPath,file,{
        cacheControl: '3600',
        upsert: false
    })*/
}

//add paper to database
export async function addPaper(paper)
{
    try{
        const {data, error} = await supabase.rpc("postPapers",{
        p_abstract: paper.abstract,
        p_authors: paper.authors,
        p_conference: paper.conference,
        p_deadline: paper.deadline,
        p_status: paper.status,
        p_submissiondate: paper.submissiondate,
        p_title: paper.title
        });

        if(error){
            return {success: false, error};
        }
        else {
            console.log(data);
            return {success: true, error: null};
        }
    }
    catch(error){
        
        return {success: false,error: error};
    }
}