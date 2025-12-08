/* eslint-disable @next/next/no-img-element */
import styles from "./messageList.module.css";
import React, {useState} from "react";

const MessageList = () => {

    // const chats = [
    //     { id: 1, message: "Hello!", sender: "user" },
    //     { id: 2, message: "Hi there! How can I assist you today?", sender: "bot" },
    //     { id: 3, message: "Can you tell me a joke?", sender: "user" },
    //     { id: 4, message: "Why don't scientists trust atoms? Because they make up everything!", sender: "bot" }
    // ];

    const [userMessage, setUserMessage] = useState("");
    const [chatHistory, setChatHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [imageFIle, setImageFile] = useState(null);

    const sendMessage = async () => {
        if (userMessage.trim() === "") return;
        setLoading(true);

        try {
            const formData = new FormData();
            if (imageFIle) {
                formData.append("image", imageFIle);
            }
            formData.append("prompt", userMessage);

            const response = await fetch("https://backend-chatbot-1qwz.onrender.com/uploadfile/", {
                method: "POST",
                body: formData, //JSON.stringify({ prompt: userMessage 
                });

            if (!response.ok) {
                throw new Error("Failed to get response from the server.");
            }

            const data = await response.json();
            
            if (imageFIle) {
                setChatHistory(prevHistory => [
                    ...prevHistory,
                    {sender: "user", message: userMessage, isImage: false},
                    {sender: "user", message: imageFIle, isImage: true},
                    {sender: "bot", message: data.response, isImage: false},
                ]);
                setImageFile(null);
            }else {
                setChatHistory(prevHistory => [
                    ...prevHistory, 
                    {sender: "user", message: userMessage, isImage: false},
                    {sender: "bot", message: data.response, isImage: false},
                ]);
            }
            
            setUserMessage("");

        } catch (error) {
            console.error("Error sending message:", error);
            alert("There was an error sending your message. Please try again.");
        } finally {
            setLoading(false);
        }
        
    };

    return (
        <div className={styles.container}>
            <h1 className="{styles.header}">Chat with Moore</h1>
            <div className={styles.chatBox}>
                {chatHistory.map((chat, index) => (
                    <div key={index} 
                        className={`${styles.message} ${chat.sender === "user" ? styles.userMessage : styles.botMessage}`} >
                        {chat.isImage ?( 
                            <img src={URL.createObjectURL(chat.message)} alt="User upload" className={styles.uploadedImage} /> )
                            : (
                                chat.message
                            )
                        }
                    </div>
                ))}
                
            </div>
            <div className={styles.inputContainer}>
                <input type="text" 
                    placeholder="Type your message..." 
                    value={userMessage}
                    onChange={(e) => setUserMessage(e.target.value)}
                    className={styles.input} 
                    disabled = {loading} />

                <label htmlFor="image-upload" className={styles.imageLabel}>📎 </label>
                <input type="file"
                    id="image-upload"
                    className={styles.inputImage} 
                    onChange={(e) => setImageFile(e.target.files[0])} />
                <button onClick={sendMessage} className={styles.button} disabled={loading}>{loading ? "Sending..." : "Send"}</button>
            </div>
        </div>
    )
};

export default MessageList;
