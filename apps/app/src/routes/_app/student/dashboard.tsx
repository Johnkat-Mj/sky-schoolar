import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/student/dashboard')({
  component: () =><StudentPage/>,
})


function StudentPage (){

  return <div>

  </div>
}