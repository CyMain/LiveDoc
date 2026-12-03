import { useEffect, useRef, useState } from "react"
import { usePageHandler } from "../../providers/PageHandlerProvider"
import { useRoomContext } from "../../providers/RoomHandlerProvider"
import "./EditingPage.css"
import Editor from "@monaco-editor/react";

function RibbonOption ({ option_data }){
    function option_function(){
        option_data.option_function
    }

    return(
        <>
            <li
                className="ribbon-option"
                onClick={option_function}
            >
                <div className="background-shape"></div>
                <span>
                    { option_data.option_name }
                </span>
            </li>
        </>
    )
}

function Ribbon(){
    const {room_name, room_users} = useRoomContext()

    const ribbon_options = [
        {
            option_name:"Chat",
            option_function: ()=>{console.log("chat section opens")},
        },
        {
            option_name:"Download",
            option_function:()=>{console.log("You download the current state of the file and the platform auto saves")},
        },
        {
            option_name:"Save",
            option_function:()=>{console.log("You manually save. No idea why you'd do that.")}
        }
    ]

    const {changePage} = usePageHandler()

    
    function handleLeave(){
        changePage("home")
    }

    return(
        <>
            <div className="ribbon">
                <div className="top">
                    <div className="top">
                        <h1 className="room-name">{room_name}</h1>
                        <span>Users:{room_users}</span>
                    </div>
                    <button
                        className="leave-room-btn"
                        onClick={handleLeave}
                    >
                        Leave Room
                    </button>
                </div>
                <div className="bottom">
                    <ul className="ribbon-options">
                        {
                            ribbon_options.map(
                                (option, index)=>{
                                    return(
                                        <RibbonOption key={index} option_data={option}/>
                                    )
                                }
                            )
                        }
                    </ul>
                </div>
            </div>
        </>
    )
}

function EditingArea({ active_file_data }){

    const [currContent, setCurrContent] = useState("")
    const [extension, setExtension] = useState("")
    const { setActiveFile } = useRoomContext()

    function handleTextChange(e){
        const next_content = (typeof e === "string" ? e : e?.target?.value ?? "")
        setCurrContent(next_content)
        // active_file_data.file_content = currContent
        setActiveFile((prev)=>({
            ...prev,
            file_content: next_content
        }))
    }

    useEffect(()=>{
        if (active_file_data){
            console.log("there's file data: ", active_file_data)
            setCurrContent(active_file_data.file_content)
            setExtension(active_file_data.file_ext)
        }
    }, [currContent, active_file_data])


    // rendering or mounting
    if (extension == "py"){
        return(<>
            <div className="editor-wrapper">
                <Editor
                    height={"100dvh"}
                    width={"100%"}
                    value={currContent}
                    onChange={handleTextChange}
                    language={"python"}
                    theme="vs-dark"
                />
            </div>
        </>)
    } else if( extension == "txt"){
         return (<>
         <div className="">
            <textarea 
                name=""
                id=""
                value={currContent}
                onChange={handleTextChange}
            ></textarea>
         </div>
        </>)
    }
    
}

function DirectoryTreeItem({ children, file_data, handleSwitch }){
    const data = {
        fileID:file_data.id,
        file_name:file_data.file_name,
        extension: file_data.file_ext,
        file_content: file_data.file_content
    }

    function handleFileSwitch(){
        handleSwitch(data.fileID)
    }

    return(
        <>
            <li className="directory-tree-item" onClick={handleFileSwitch}>
                <p>
                    {data.file_name}
                </p>
                {children}
            </li>
        </>
    )
}

function DirectoryTree({files, handleSwitch}){
    /*
        Files are structured as:
            {
                file_name:
                file_ext:
                file_content:
            }
     */
    const [currTree, setCurrTree] = useState([])

    useEffect(()=>{
        if (files){
            setCurrTree(files)
        }
    }, [files])

    console.log("rendering directory tree")

    return(
        <>
            <div className="directory-tree">
                List is down here:
                <ul className="directory-tree-list">
                    {
                        currTree.map(
                            (file_item)=>{
                                return(
                                        <DirectoryTreeItem key={file_item.id} file_data={file_item} handleSwitch={handleSwitch}>

                                        </DirectoryTreeItem>
                                )
                            }
                        )
                    }
                </ul>
            </div>
        </>
    )
}

export default function EditingPage(){
    const { room_files, room_files_data, setRoomFilesData, activeFile, setActiveFile, filesBreakdown } = useRoomContext();

    // const [files_breakdown, set_files_breakdown] = useState([])

    // const [this_room_data, set_this_room_data] = useState({
    //     room_name:"Greetings",
    //     room_users:1,
    //     active_file:{}, //To be used for the download feature
    // })
    // const {editRoomData} = usePageHandler()

    // //useEffect for handling basic room data
    // useEffect(()=>{
    //     if (editRoomData){
    //         set_this_room_data((prev)=>({
    //             ...prev,
    //             ...editRoomData
    //         }))
    //     }
    //     console.log("editing room open")
    //     console.log("room_data: ", this_room_data)
    //     console.log("picked_room_data: ", editRoomData)
    // }, [editRoomData])

    //use Effect for handling file loading.
    useEffect(()=>{
        if (room_files){
            console.log("Room Files: ", room_files)


            async function loadBreakdown(){
                const promiseList = filesBreakdown(room_files)
                const breakdown =  await Promise.all(promiseList)
                // set_files_breakdown(breakdown)
                setRoomFilesData(breakdown)
                setActiveFile(breakdown[0])
                // set_this_room_data((prev)=>({
                //     ...prev,
                //     active_file: breakdown[0]
                // }))
            }

            loadBreakdown()
        }

    },[room_files])


    function handleFileSave(fileID, currContent){
        const target = room_files_data.find((file)=>file.id === fileID);
        const targetIndex = room_files_data.findIndex((file)=>file.id === fileID);
        target.file_content = currContent;

        const new_room_files_data = room_files_data;
        new_room_files_data[targetIndex] = target

        setRoomFilesData(new_room_files_data)
        // console.log("saving")
        // console.log("saving file: ", target)
        // setActiveFile((prev)=>({
        //     ...prev,
        //     file_content:currContent
        // }))
        // target.file_content = currContent;
        // console.log("saved")
        console.log("target content changes to: ", currContent)
        console.log("from: ", target.file_content)
    }

    function handleSwitch(newFileID){
        const newFile = room_files_data.find((file)=>file.id === newFileID)
        handleFileSave(activeFile.id, activeFile.file_content)
        // handleFileSave(this_room_data.active_file.id, this_room_data.active_file.file_content )
        setActiveFile((prev)=>({
            ...prev,
            ...newFile
        }))
        // set_this_room_data((prev)=>({
        //     ...prev,
        //     active_file: newFile
        // }))
    }
    
    return(
        <>
            <Ribbon/>
            <DirectoryTree files={room_files_data} handleSwitch={handleSwitch}/>

            <div className="">
                <EditingArea
                    active_file_data={activeFile}
                />
            </div>
        </>
    )
}