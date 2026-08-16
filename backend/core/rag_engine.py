import os
from langchain_mistralai import ChatMistralAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableLambda
from core.vector_store import build_vector_store, load_vector_store, get_retriever, CHROMA_DIR, COLLECTION_NAME


def get_llm():
    return ChatMistralAI(
        model="mistral-small-latest",
        mistral_api_key=os.getenv("MISTRAL_API_KEY"),
        temperature=0.3,
    )


def format_docs(docs):
    return "\n\n".join([doc.page_content for doc in docs])


def _build_prompt():
    return ChatPromptTemplate.from_messages(
        [(
            "system",
            """You are an expert meeting assistant. Answer the user's question using \
the meeting transcript context provided below. The context is a set of \
retrieved excerpts, not the full transcript, and may use different wording \
than the question - so infer and synthesize from what's there rather than \
requiring an exact phrase match.

Only say "I could not find this information in the meeting transcript." if \
the context is genuinely unrelated to the question. Otherwise, answer using \
what the context supports, even if it's partial.

Always be concise and precise. If quoting someone, mention it clearly.

Context from meeting transcript:
{context}""",
        ),
            ("human", "{question}"),
        ]
    )


def build_rag_chain(transcript: str, persist_directory: str = CHROMA_DIR,
                     collection_name: str = COLLECTION_NAME):
    vector_store = build_vector_store(transcript, persist_directory=persist_directory,
                                       collection_name=collection_name)

    retriever = get_retriever(vector_store, k=6)

    llm = get_llm()

    prompt = _build_prompt()

    # full LCEL Rag pipeline
    rag_chain = (
        {"context": retriever | RunnableLambda(format_docs),
         "question": RunnablePassthrough()
         }
        | prompt | llm | StrOutputParser()
    )

    return rag_chain


def load_rag_chain(persist_directory: str = CHROMA_DIR, collection_name: str = COLLECTION_NAME):
    vector_store = load_vector_store(persist_directory=persist_directory, collection_name=collection_name)
    retriever = get_retriever(vector_store)

    llm = get_llm()
    prompt = _build_prompt()

    rag_chain = (
        {
            "context": retriever | RunnableLambda(format_docs),
            "question": RunnablePassthrough(),
        }
        | prompt | llm | StrOutputParser()
    )

    return rag_chain


def ask_question(rag_chain, question: str) -> str:
    return rag_chain.invoke(question)
