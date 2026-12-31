import LegalPage from '../components/LegalPage'

export default function Privacy() {
  return (
    <LegalPage
      title="隐私政策"
      subtitle="本政策说明「摩尔 · 化学知识点题库」如何收集、使用与保护你的个人信息。"
      updatedAt="2026 年 12 月 31 日"
    >
      <section>
        <h2>一、我们收集哪些信息</h2>
        <ul>
          <li>账号信息：用户名、邮箱地址、加密后的密码（仅保存不可逆的哈希值，不保存明文密码）。</li>
          <li>同意记录：你勾选同意本政策与《服务条款》的时间。</li>
          <li>使用信息：登录时间、答题记录（知识点、题目编号、你的选择、是否正确、作答时间）、错题本与收藏记录。</li>
          <li>设备会话：用于保持登录状态的 Cookie 标识（保存在服务端，不包含密码）。</li>
        </ul>
        <p>我们不收集与化学刷题无关的敏感个人信息，也不会要求你提供身份证件、支付信息等资料。</p>
      </section>

      <section>
        <h2>二、我们如何使用这些信息</h2>
        <ul>
          <li>提供登录、注册与账号安全校验。</li>
          <li>统计你在各化学知识点的作答数量与正确率，生成掌握度与错题本。</li>
          <li>管理员在后台查看注册信息、处理账号问题（如重置密码、停用违规账号）。</li>
        </ul>
      </section>

      <section>
        <h2>三、信息的存储与保护</h2>
        <p>
          本站部署于 Cloudflare 的全球边缘网络，账号、知识点与题库数据存放在 Cloudflare D1
          数据库，登录会话存放在 Cloudflare KV，题目配图等文件存放在 Cloudflare R2。
        </p>
        <ul>
          <li>密码使用 PBKDF2-SHA256 加盐哈希存储，任何人（包括管理员）都无法查看明文密码。</li>
          <li>登录凭据通过 HttpOnly Cookie 传输，页面脚本无法读取。</li>
          <li>管理员重置密码后，原密码立即失效；被停用的账号无法登录。</li>
          <li>我们采取合理的技术措施保护数据安全，但无法承诺绝对安全。</li>
        </ul>
      </section>

      <section>
        <h2>四、Cookie 的使用</h2>
        <p>
          我们只使用一个名为 mol_session 的必要 Cookie 来维持登录状态，不使用第三方广告 Cookie
          或跨站追踪 Cookie。你退出登录后，该会话即失效。
        </p>
      </section>

      <section>
        <h2>五、信息共享</h2>
        <p>
          我们不向任何第三方出售、出租或交换你的个人信息。仅在法律法规要求或经你明确同意的情况下，
          才会对外提供必要信息。
        </p>
      </section>

      <section>
        <h2>六、你的权利</h2>
        <ul>
          <li>你可以在登录后查看与修改自己的账号密码，并导出自己的答题记录（CSV）。</li>
          <li>你可以通过服务联系邮箱 soralabe@foxmail.com 联系管理员查询、更正或删除你的账号与相关数据。</li>
          <li>如你不同意本政策，请勿注册或使用本服务。</li>
        </ul>
      </section>

      <section>
        <h2>七、未成年人保护</h2>
        <p>
          若你未满 18 周岁，请在监护人陪同下阅读本政策并使用本服务；监护人发现未成年人未经同意
          提供信息的，可发送邮件至 soralabe@foxmail.com 联系管理员删除相关账号。
        </p>
      </section>

      <section>
        <h2>八、政策更新与联系方式</h2>
        <p>
          本政策更新后会在本页面公布并标注更新时间。对隐私政策有任何疑问，可通过服务联系邮箱联系我们。
        </p>
        <p>
          服务联系邮箱：
          <a href="mailto:soralabe@foxmail.com" className="text-accent underline underline-offset-2 hover:text-fg">
            soralabe@foxmail.com
          </a>
        </p>
      </section>
    </LegalPage>
  )
}
