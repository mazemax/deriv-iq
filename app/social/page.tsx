import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { SocialContentEngine } from '@/components/dashboard/social-content-engine'

export default async function SocialPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const userName = profile
    ? `${profile.first_name} ${profile.last_name}`
    : user.email?.split('@')[0] || 'Trader'

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader userName={userName} unreadAlerts={3} />

      <main className="container px-4 py-6">
        <div className="max-w-3xl mx-auto min-h-[600px]">
          <SocialContentEngine />
        </div>
      </main>
    </div>
  )
}
