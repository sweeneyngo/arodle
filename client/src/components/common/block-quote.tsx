const BlockQuote: React.FC<{
  children: React.ReactNode
}> = ({ children }) => {
  return <blockquote className="mt-6 cursor-default border-l-2 pl-6 italic">{children}</blockquote>
}
export default BlockQuote
