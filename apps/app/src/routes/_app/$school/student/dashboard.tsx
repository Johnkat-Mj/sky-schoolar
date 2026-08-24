import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/$school/student/dashboard')({
  component: () =><StudentPage/>,
})


function StudentPage (){

  return <div>

  </div>
}